import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import SftpClient from 'ssh2-sftp-client';

export type InboundCategory = 'ACK' | 'NACK' | 'UNPAID' | 'STATEMENT';

interface InboundFolder {
  category: InboundCategory;
  path: string;
}

/**
 * SFTP transport to SPEG (Secure Partner Exchange Gateway), the SFTPGo-managed bridge Nedbank
 * fetches CPS files from and drops ACK/NACK/UNPAID/STATEMENT responses into.
 *
 * Per SPEG's connection requirements: SSH public-key auth only (Ed25519), port 2022, mandatory
 * host-key pinning, atomic upload (temp name → rename) to the outbound directory, list+download
 * (no delete) on the inbound response directory.
 */
@Injectable()
export class CpsSftpService implements OnModuleInit {
  private readonly logger = new Logger(CpsSftpService.name);

  async onModuleInit() {
    this.assertEnvironmentSafety();

    if (this.isMockMode()) {
      this.logger.warn('CPS SFTP is running in mock mode. No remote SFTP connections will be attempted.');
      return;
    }
    if (!this.isStartupVerificationEnabled()) {
      this.logger.warn('Skipping CPS SFTP startup verification because CPS_SFTP_VERIFY_ON_STARTUP=false.');
      return;
    }
    await this.verifyConnectivity();
  }

  // ---------------------------------------------------------------------------
  // Outbound — atomic upload
  // ---------------------------------------------------------------------------

  /** Local archiving is the caller's job (CpsBatchGenerationService archives by action date,
   *  since the CPS filename has no date and recurs across days). */
  async sendOutboundFile(fileName: string, content: string): Promise<{ delivered: boolean; remotePath?: string; mocked?: boolean }> {
    const outboundDir = process.env.CPS_SFTP_REMOTE_OUTBOUND_DIR ?? '/outbound';

    if (this.isMockMode()) {
      this.logger.warn(`Mock SFTP mode enabled. Simulating atomic upload of ${fileName} to ${outboundDir}.`);
      return { delivered: true, mocked: true, remotePath: `${outboundDir}/${fileName}` };
    }

    const client = new SftpClient();
    try {
      await client.connect(await this.buildConnectionConfig());

      const finalPath = `${outboundDir}/${fileName}`;
      const alreadyExists = await client.exists(finalPath);
      if (alreadyExists) {
        // SPEG spec: an existing final filename is an error, never overwritten.
        throw new Error(`CPS outbound file ${fileName} already exists at ${finalPath} — refusing to overwrite`);
      }

      // Atomic publish: upload under a temp name, confirm, then rename to the final CPS-spec name.
      const tempName = `.${fileName}.part.${this.utcTimestamp()}.${randomBytes(4).toString('hex')}`;
      const tempPath = `${outboundDir}/${tempName}`;

      await client.put(Buffer.from(content, 'utf8'), tempPath);
      await client.rename(tempPath, finalPath);

      return { delivered: true, remotePath: finalPath };
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  /** Names currently in the remote outbound folder. Files are never deleted on our side, so these
   *  names must not be reused for a new same-day file. Empty in mock mode. */
  async listOutboundFiles(): Promise<string[]> {
    if (this.isMockMode()) return [];
    const outboundDir = process.env.CPS_SFTP_REMOTE_OUTBOUND_DIR ?? '/outbound';
    const client = new SftpClient();
    try {
      await client.connect(await this.buildConnectionConfig());
      const entries = await client.list(outboundDir);
      return entries.map((e: { name: string }) => e.name);
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  // ---------------------------------------------------------------------------
  // Inbound — list, then download only what hasn't been processed yet
  // ---------------------------------------------------------------------------

  async listInboundFolders(): Promise<Array<InboundFolder & { files: string[] }>> {
    const folders = this.getInboundFolders();

    if (this.isMockMode()) {
      return folders.map((folder) => ({ ...folder, files: [] }));
    }

    const client = new SftpClient();
    try {
      await client.connect(await this.buildConnectionConfig());
      return await Promise.all(
        folders.map(async (folder) => {
          const entries = await client.list(folder.path).catch((err: unknown) => {
            this.logger.error(`Failed to list ${folder.category} folder ${folder.path}: ${(err as Error).message}`);
            return [];
          });
          return { ...folder, files: entries.map((e: { name: string }) => e.name) };
        }),
      );
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  /** Downloads one inbound file to a local temp path and returns its full content as a Buffer. */
  async downloadInboundFile(remoteDir: string, fileName: string): Promise<Buffer> {
    if (this.isMockMode()) {
      throw new Error('downloadInboundFile called in mock mode — no remote file to fetch');
    }

    const archiveDir = process.env.CPS_LOCAL_ARCHIVE_DIR ?? '/tmp/cps-archive';
    await fs.mkdir(archiveDir, { recursive: true });
    const localTempPath = path.join(archiveDir, `.inbound.${fileName}.${randomBytes(4).toString('hex')}.tmp`);

    const client = new SftpClient();
    try {
      await client.connect(await this.buildConnectionConfig());
      // get() either completes fully or throws — a network drop mid-transfer surfaces as an
      // error here rather than a silently-truncated file, so an interrupted download never
      // gets treated as "received"; the next poll cycle just retries.
      await client.get(`${remoteDir}/${fileName}`, localTempPath);
      const content = await fs.readFile(localTempPath);
      return content;
    } finally {
      await client.end().catch(() => undefined);
      await fs.unlink(localTempPath).catch(() => undefined);
    }
  }

  // ---------------------------------------------------------------------------
  // Diagnostics
  // ---------------------------------------------------------------------------

  async verifyConnectivity() {
    if (this.isMockMode()) {
      return { reachable: true, mocked: true, host: process.env.CPS_SFTP_HOST };
    }

    const host = process.env.CPS_SFTP_HOST;
    if (!host) {
      this.logger.warn('Skipping SFTP startup verification because CPS_SFTP_HOST is not configured.');
      return { reachable: false, skipped: true };
    }

    const client = new SftpClient();
    try {
      await client.connect(await this.buildConnectionConfig());
      const outboundDir = process.env.CPS_SFTP_REMOTE_OUTBOUND_DIR ?? '/outbound';
      await client.exists(outboundDir);
      this.logger.log(`Verified CPS SFTP connectivity to ${host}:${this.port()}.`);
      return { reachable: true, host, outboundDir };
    } catch (error) {
      this.logger.error(`CPS SFTP connectivity check failed for ${host}:${this.port()}: ${(error as Error).message}`);
      throw error;
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  // ---------------------------------------------------------------------------
  // Connection config
  // ---------------------------------------------------------------------------

  private async buildConnectionConfig(): Promise<Record<string, unknown>> {
    const privateKeyPath = process.env.CPS_SFTP_PRIVATE_KEY_PATH;
    if (!privateKeyPath) {
      throw new Error('CPS_SFTP_PRIVATE_KEY_PATH is not configured — SPEG requires SSH public-key auth (password auth is prohibited)');
    }
    const privateKey = await fs.readFile(privateKeyPath, 'utf8');
    const expectedFingerprint = process.env.CPS_SFTP_HOST_KEY_FINGERPRINT;

    return {
      host: process.env.CPS_SFTP_HOST,
      port: this.port(),
      username: process.env.CPS_SFTP_USERNAME,
      privateKey,
      passphrase: process.env.CPS_SFTP_PRIVATE_KEY_PASSPHRASE || undefined,
      readyTimeout: Number(process.env.CPS_SFTP_READY_TIMEOUT_MS ?? 20000),
      // Mandatory host-key pinning — reject an unknown or changed key rather than trust-on-first-use.
      hostHash: 'sha256',
      hostVerifier: (hashedKey: string) => {
        if (!expectedFingerprint) {
          this.logger.error('CPS_SFTP_HOST_KEY_FINGERPRINT is not configured — refusing to connect without host-key pinning');
          return false;
        }
        const matches = hashedKey.toLowerCase() === expectedFingerprint.toLowerCase();
        if (!matches) {
          this.logger.error(`CPS SFTP host key fingerprint mismatch — expected ${expectedFingerprint}, got ${hashedKey}`);
        }
        return matches;
      },
    };
  }

  private port(): number {
    return Number(process.env.CPS_SFTP_PORT ?? 2022);
  }

  private isMockMode(): boolean {
    return (process.env.CPS_SFTP_MODE ?? 'mock').toLowerCase() === 'mock';
  }

  /** Both hosted environments deliver CPS files; sandbox targets the separate QA account. */
  private assertEnvironmentSafety(): void {
    if (['sandbox', 'production'].includes(process.env.NODE_ENV ?? '') && this.isMockMode()) {
      throw new Error('CPS_SFTP_MODE must be real when NODE_ENV is sandbox or production');
    }
  }

  private isStartupVerificationEnabled(): boolean {
    return (process.env.CPS_SFTP_VERIFY_ON_STARTUP ?? 'true').toLowerCase() !== 'false';
  }

  private getInboundFolders(): InboundFolder[] {
    const base = process.env.CPS_SFTP_REMOTE_INBOUND_DIR ?? '/inbound';
    return [
      { category: 'ACK', path: process.env.CPS_SFTP_REMOTE_ACK_DIR ?? `${base}/ack` },
      { category: 'NACK', path: process.env.CPS_SFTP_REMOTE_NACK_DIR ?? `${base}/nack` },
      { category: 'UNPAID', path: process.env.CPS_SFTP_REMOTE_UNPAID_DIR ?? `${base}/unpaid` },
      { category: 'STATEMENT', path: process.env.CPS_SFTP_REMOTE_STATEMENT_DIR ?? `${base}/statement` },
    ];
  }

  private utcTimestamp(): string {
    return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  }
}
