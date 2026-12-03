"""Fill Vodacom's Test Results Template from results.jsonl.
Usage: python -I fill.py <template.docx> <results.jsonl> <out.docx>"""
import json, sys, copy
import docx
from docx.shared import Pt

tpl, res_path, out = sys.argv[1:4]
rows = [json.loads(l) for l in open(res_path)]
by = {}
for r in rows:
    by.setdefault(r['section'], []).append(r)

DEFINITIVE = {'INS-6', 'INS-15', 'INS-35', 'INS-2006'}

def code(r):
    return r['response'].get('output_ResponseCode') if isinstance(r['response'], dict) else None

def handling(r):
    c, s = code(r), r['section']
    if s == 'SESSION':
        return 'Session key cached and RSA-encrypted on every call'
    if s == 'QUERY':
        if c == 'INS-0':
            if r['response'].get('output_Reversed') == 'True':
                return 'Golink marks payment reversed'
            return 'Golink marks payment SUCCESS'
        return 'Golink keeps payment PENDING; status poll retries'
    if c == 'INS-0':
        return 'Golink: SUCCESS'
    if c in DEFINITIVE:
        return 'Golink: FAILED (no retry)'
    return 'Golink: PENDING, resolved by Query Transaction Status'

def result_text(r):
    ok = code(r) == r['expected']
    return f"{'Passed' if ok else 'FAILED'} — HTTP {r['status']}, {code(r)}. {handling(r)}"

def req_text(r):
    q = r['request']
    head = f"{r['method']} {r['path']}"
    if r['method'] == 'GET' and r['section'] != 'SESSION':
        head += ' (query string)'
    return head + '\n' + json.dumps(q, indent=2)

def resp_text(r):
    return f"HTTP {r['status']}\n" + json.dumps(r['response'], indent=2)

def set_cell(cell, text, mono=False):
    for p in cell.paragraphs[1:]:
        p._element.getparent().remove(p._element)
    p = cell.paragraphs[0]
    for run in list(p.runs):
        run._element.getparent().remove(run._element)
    lines = text.split('\n')
    run = p.add_run()
    for i, line in enumerate(lines):
        if i:
            run.add_break()
        run.add_text(line)
    if mono:
        run.font.name = 'Consolas'
        run.font.size = Pt(7)
    else:
        run.font.size = Pt(9)

def norm(s):
    return ''.join(ch for ch in s.lower() if ch.isalnum()).replace('valied', 'valid').replace('revsersed', 'reversed')

def match(label, section):
    n = norm(label)
    for r in by[section]:
        if norm(r['scenario']) and norm(r['scenario']) in n or n.lstrip('0123456789') == norm(r['scenario']):
            return r
    for r in by[section]:  # strip leading numbering like "1." from template labels
        if n.lstrip('0123456789').startswith(norm(r['scenario'])[:20]):
            return r
    return None

d = docx.Document(tpl)
t = d.tables
session = by['SESSION'][0]
# (summary table, detail table, section, detail first data row)
plan = [(t[0], t[1], 'C2B', 1), (t[2], t[3], 'B2C', 1), (t[4], t[5], 'QUERY', 2), (t[6], t[7], 'REVERSAL', 2)]
missing = []
for summ, det, sec, first in plan:
    for row in summ.rows:
        label = row.cells[0].text.strip()
        if not label or label.startswith('End Point'):
            continue
        r = session if 'session' in norm(label) else match(label, sec)
        if r is None:
            missing.append((sec, label)); continue
        set_cell(row.cells[1], result_text(r))
    for row in det.rows[first:]:
        label = row.cells[0].text.strip()
        r = match(label, sec)
        if r is None:
            missing.append((sec + ' detail', label)); continue
        set_cell(row.cells[1], req_text(r), mono=True)
        set_cell(row.cells[2], resp_text(r), mono=True)

for p in d.paragraphs:
    if p.text.strip().startswith('Shortcode:'):
        for run in list(p.runs):
            run._element.getparent().remove(run._element)
        p.add_run('Shortcode: 000000 (M-PESA Lesotho sandbox). Base URL: https://openapi.m-pesa.com/sandbox/ipg/v2/vodacomLES. Tested 3 December 2026.')

d.save(out)
print('missing:', missing)
print('passed:', sum(code(r) == r['expected'] for r in rows), '/', len(rows))
