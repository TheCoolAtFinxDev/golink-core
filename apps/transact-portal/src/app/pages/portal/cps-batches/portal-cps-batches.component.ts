import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CpsBatch, CpsQueuedItem, Merchant, PortalApiService } from '../shared/portal-api.service';
import { apiError, isQueued, queuedMessage } from '../shared/four-eyes';

/** Today's date in Lesotho (Africa/Maseru) as YYYY-MM-DD — Nedbank only processes a file on its action date. */
function maseruToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Maseru', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

@Component({
  selector: 'app-portal-cps-batches',
  templateUrl: './portal-cps-batches.component.html',
  styleUrls: ['./portal-cps-batches.component.scss'],
  standalone: false,
})
export class PortalCpsBatchesComponent implements OnInit {
  loading = true;
  generating = false;
  busyBatchId = '';
  error = '';
  successMessage = '';

  merchants: Merchant[] = [];
  batches: CpsBatch[] = [];
  queue: CpsQueuedItem[] = [];

  merchantId = '';
  actionDate = maseruToday();
  upload = true;
  /** Admin override for items the duplicate check flags — its own approval action. */
  allowDuplicates = false;
  readonly today = maseruToday();

  constructor(private readonly api: PortalApiService) {}

  ngOnInit(): void {
    this.api.getMerchants().subscribe({
      next: (merchants) => (this.merchants = merchants),
      error: () => undefined,
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    const merchantId = this.merchantId || undefined;
    forkJoin({ batches: this.api.getCpsBatches(merchantId), queue: this.api.getCpsQueue(merchantId) }).subscribe({
      next: ({ batches, queue }) => {
        this.batches = batches;
        this.queue = queue;
        this.loading = false;
        setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
      },
      error: (err) => {
        this.error = apiError(err, 'Failed to load CPS data.');
        this.loading = false;
      },
    });
  }

  get isToday(): boolean { return this.actionDate === this.today; }
  get compactActionDate(): string { return this.actionDate.replace(/-/g, ''); }

  /** Items the generator will take: queued for this merchant, scheduled on or before the action date. */
  get dueItems(): CpsQueuedItem[] {
    return this.queue.filter((q) => (!this.merchantId || q.merchantId === this.merchantId) && q.actionDate <= this.compactActionDate);
  }
  get dueTotal(): number { return this.dueItems.reduce((sum, q) => sum + Number(q.amount), 0); }

  onDateChange(): void {
    if (!this.isToday) this.upload = false;
  }

  generateNow(): void {
    if (!this.merchantId) { this.error = 'Choose a merchant first.'; return; }
    const upload = this.upload && this.isToday;
    const what = `${this.dueItems.length} item(s), LSL ${this.dueTotal.toFixed(2)}, action date ${this.actionDate}`;
    const dup = this.allowDuplicates ? '\n\nOVERRIDE: items flagged as duplicates of recent payments will be released.' : '';
    if (!confirm(`Request a CPS file (${what})${upload ? ' with upload to Nedbank SPEG' : ' — file only, no upload'}?\n\nA second administrator must approve it before anything is generated.${dup}`)) return;

    this.generating = true;
    this.error = '';
    this.successMessage = '';
    this.api.generateCpsBatch({ merchantId: this.merchantId, actionDate: this.actionDate, upload, allowDuplicates: this.allowDuplicates || undefined }).subscribe({
      next: (res) => {
        this.generating = false;
        if (isQueued(res)) { this.successMessage = queuedMessage(res); this.allowDuplicates = false; return; }
        const amount = `LSL ${Number(res.totalAmount).toFixed(2)}`;
        if (res.uploadError) {
          this.error = `${res.fileName} generated (${res.totalTransactions} items, ${amount}) but the upload failed: ${res.uploadError}. Use Upload to retry.`;
        } else {
          this.successMessage = `${res.fileName} generated — ${res.totalTransactions} items, ${amount}${res.uploaded ? `, uploaded to ${res.remotePath}` : ' (not uploaded)'}.`;
        }
        this.load();
      },
      error: (err) => {
        this.generating = false;
        this.error = apiError(err, 'Generate failed.');
      },
    });
  }

  download(batch: CpsBatch): void {
    this.busyBatchId = batch.id;
    this.api.downloadCpsBatchFile(batch.id).subscribe({
      next: (blob) => {
        this.busyBatchId = '';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = batch.fileName;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => { this.busyBatchId = ''; this.error = `Could not download ${batch.fileName}.`; },
    });
  }

  canUpload(batch: CpsBatch): boolean {
    return batch.status === 'FILE_GENERATED' && batch.requestedActionDate === this.today.replace(/-/g, '');
  }

  submit(batch: CpsBatch): void {
    if (!confirm(`Request upload of ${batch.fileName} (${batch.totalTransactions} items) to Nedbank SPEG? A second administrator must approve it.`)) return;
    this.busyBatchId = batch.id;
    this.api.submitCpsBatch(batch.id).subscribe({
      next: (res) => {
        this.busyBatchId = '';
        this.successMessage = isQueued(res) ? queuedMessage(res) : `${batch.fileName} uploaded to ${res.remotePath}.`;
        this.load();
      },
      error: (err) => { this.busyBatchId = ''; this.error = apiError(err, 'Upload failed.'); },
    });
  }

  discard(batch: CpsBatch): void {
    const reason = prompt(`Discard ${batch.fileName}? Its ${batch.totalTransactions} item(s) go back to the queue. Reason:`, 'Regenerate requested');
    if (reason === null) return;
    this.busyBatchId = batch.id;
    this.api.discardCpsBatch(batch.id, reason).subscribe({
      next: (res) => { this.busyBatchId = ''; this.successMessage = `${res.fileName} discarded — ${res.requeued} item(s) re-queued.`; this.load(); },
      error: (err) => { this.busyBatchId = ''; this.error = apiError(err, 'Discard failed.'); },
    });
  }

  formatDate(yyyymmdd: string): string {
    return yyyymmdd?.length === 8 ? `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}` : yyyymmdd;
  }

  statusBadge(status: string): string {
    switch (status) {
      case 'FILE_GENERATED':     return 'bg-secondary-subtle text-secondary';
      case 'SENT':               return 'bg-info-subtle text-info';
      case 'ACK_RECEIVED':
      case 'SETTLED':
      case 'COMPLETED':          return 'bg-success-subtle text-success';
      case 'PARTIALLY_ACCEPTED': return 'bg-warning-subtle text-warning';
      case 'REJECTED':
      case 'FAILED':
      case 'RESPONSE_PROCESSING_FAILED': return 'bg-danger-subtle text-danger';
      default:                   return 'bg-secondary-subtle text-secondary';
    }
  }
}
