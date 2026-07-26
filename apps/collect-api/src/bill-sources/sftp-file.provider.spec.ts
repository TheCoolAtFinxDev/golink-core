import { SftpFileBillProvider } from './sftp-file.provider';

describe('SftpFileBillProvider', () => {
  it('declares the SFTP_FILE method', () => {
    const provider = new SftpFileBillProvider();
    expect(provider.method).toBe('SFTP_FILE');
  });

  it('never finds a bill — shell only, real bills arrive via a scheduled file poll, not on-demand', async () => {
    const provider = new SftpFileBillProvider();

    const result = await provider.queryBill({
      billerId: 'biller-1',
      config: { sftpHost: 'sftp.example.com' },
    });

    expect(result.found).toBe(false);
    expect(result.bills).toEqual([]);
    expect(result.failureReason).toMatch(/scheduled poll/);
  });
});
