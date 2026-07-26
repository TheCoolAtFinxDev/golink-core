import { CollectUploadBillProvider } from './collect-upload.provider';

describe('CollectUploadBillProvider', () => {
  it('declares the COLLECT_UPLOAD method', () => {
    const provider = new CollectUploadBillProvider();
    expect(provider.method).toBe('COLLECT_UPLOAD');
  });

  it('never finds a bill — this method has no on-demand query, bills only arrive via POST /bills', async () => {
    const provider = new CollectUploadBillProvider();

    const result = await provider.queryBill({
      billerId: 'biller-1',
      customerRef: '0555000111',
      config: {},
    });

    expect(result.found).toBe(false);
    expect(result.bills).toEqual([]);
    expect(result.failureReason).toMatch(/manual Collect upload/);
  });
});
