import { DocumentStatus, KycCaseStatus, RequirementLevel } from '../../generated/prisma';
import { resolveChecklist } from '../document-requirements/checklist';
import { evaluateDecision } from './decision-rules';
import type { OutstandingDocument } from './decision-rules';

const doc = (documentType: string, level: RequirementLevel, status: DocumentStatus): OutstandingDocument => ({
  documentType: documentType as OutstandingDocument['documentType'],
  label: documentType,
  level,
  status,
});

describe('evaluateDecision', () => {
  const docs = [
    doc('ID_OR_PASSPORT', RequirementLevel.MANDATORY_BLOCKING, DocumentStatus.VERIFIED),
    doc('TAX_CLEARANCE', RequirementLevel.MANDATORY_NON_BLOCKING, DocumentStatus.REQUIRED),
    doc('BANK_STATEMENTS', RequirementLevel.OPTIONAL, DocumentStatus.REQUIRED),
  ];

  it('approves when every blocking document is verified, recording non-blocking gaps', () => {
    const result = evaluateDecision(KycCaseStatus.PENDING, docs, 'APPROVE');
    expect(result).toEqual({ allowed: true, outstanding: [docs[1]] });
  });

  it.each([DocumentStatus.REQUIRED, DocumentStatus.SUBMITTED, DocumentStatus.REJECTED])(
    'refuses approval while a blocking document is %s',
    (status) => {
      const blocking = doc('COMPANY_EXTRACT', RequirementLevel.MANDATORY_BLOCKING, status);
      const result = evaluateDecision(KycCaseStatus.IN_REVIEW, [...docs, blocking], 'APPROVE');
      expect(result).toEqual({
        allowed: false,
        reason: 'BLOCKING_DOCUMENTS',
        blocking: [blocking],
      });
    },
  );

  it('allows reject and manual review regardless of documents', () => {
    const blocking = [doc('COMPANY_EXTRACT', RequirementLevel.MANDATORY_BLOCKING, DocumentStatus.REQUIRED)];
    expect(evaluateDecision(KycCaseStatus.PENDING, blocking, 'REJECT').allowed).toBe(true);
    expect(evaluateDecision(KycCaseStatus.PENDING, blocking, 'MANUAL_REVIEW').allowed).toBe(true);
  });

  it.each([KycCaseStatus.APPROVED, KycCaseStatus.REJECTED, KycCaseStatus.EXPIRED])(
    'refuses any decision on a %s case',
    (status) => {
      expect(evaluateDecision(status, [], 'REJECT')).toEqual({
        allowed: false,
        reason: 'CASE_CLOSED',
      });
    },
  );
});

describe('resolveChecklist', () => {
  const requirements = [
    {
      documentType: 'ID_OR_PASSPORT' as const,
      label: 'ID',
      level: RequirementLevel.MANDATORY_BLOCKING,
      tierLevels: [],
    },
    {
      documentType: 'TAX_CLEARANCE' as const,
      label: 'Tax',
      level: RequirementLevel.OPTIONAL,
      tierLevels: [
        { tierId: 't1', level: RequirementLevel.NOT_REQUIRED },
        { tierId: 't3', level: RequirementLevel.MANDATORY_BLOCKING },
      ],
    },
  ];

  it('uses default levels when the case has no tier', () => {
    expect(resolveChecklist(requirements, null).map((i) => i.level)).toEqual([
      RequirementLevel.MANDATORY_BLOCKING,
      RequirementLevel.OPTIONAL,
    ]);
  });

  it('applies tier overrides and drops NOT_REQUIRED items', () => {
    expect(resolveChecklist(requirements, 't1').map((i) => i.documentType)).toEqual(['ID_OR_PASSPORT']);
    expect(resolveChecklist(requirements, 't3')[1].level).toBe(RequirementLevel.MANDATORY_BLOCKING);
  });

  it('falls back to the default for a tier without an override', () => {
    expect(resolveChecklist(requirements, 't2')[1].level).toBe(RequirementLevel.OPTIONAL);
  });
});
