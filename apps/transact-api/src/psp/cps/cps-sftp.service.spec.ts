import { CpsSftpService } from './cps-sftp.service';

describe('CpsSftpService environment safety', () => {
  const originalEnvironment = process.env;

  beforeEach(() => {
    process.env = { ...originalEnvironment };
  });

  afterAll(() => {
    process.env = originalEnvironment;
  });

  it('refuses mock CPS transport in sandbox', async () => {
    process.env.NODE_ENV = 'sandbox';
    process.env.CPS_SFTP_MODE = 'mock';

    await expect(new CpsSftpService().onModuleInit()).rejects.toThrow(
      'CPS_SFTP_MODE must be real when NODE_ENV is sandbox or production',
    );
  });

  it('allows the sandbox QA transport', async () => {
    process.env.NODE_ENV = 'sandbox';
    process.env.CPS_SFTP_MODE = 'real';
    process.env.CPS_SFTP_VERIFY_ON_STARTUP = 'false';

    await expect(new CpsSftpService().onModuleInit()).resolves.toBeUndefined();
  });
});
