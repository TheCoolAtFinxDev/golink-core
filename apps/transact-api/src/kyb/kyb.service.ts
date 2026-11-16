import {
  BadGatewayException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VetxClient, VetxClientError } from '@golink-suite/vetx-client';
import type { KycCase, KycCaseStatus, KycDocumentType } from '@golink-suite/vetx-client';
import { PrismaService } from '../prisma/prisma.service';
import { StartKybDto, SubmitKybDocumentDto } from './dto/start-kyb.dto';
import { FINAL_KYB_STATUSES, kybStatusFromCase } from './kyb-status';

const kybSelect = {
  id: true,
  name: true,
  kybStatus: true,
  vetxCaseId: true,
  kybReason: true,
  kybDecidedAt: true,
} as const;

// Transact is just another VetX client: merchants (and BILLER profiles) are
// KYB'd as BUSINESS cases under Transact's own VetX API key, with
// externalRef = merchant.id. VetX decides; Transact mirrors the outcome on
// Merchant.kybStatus, which gates live payments (see merchant-eligibility.ts).
@Injectable()
export class KybService {
  private readonly logger = new Logger(KybService.name);
  private vetxClient?: VetxClient;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  // Lazy so a missing VETX_API_KEY only breaks KYB endpoints, not app boot.
  private get vetx(): VetxClient {
    if (!this.vetxClient) {
      const apiKey = this.config.get<string>('VETX_API_KEY');
      if (!apiKey) throw new ServiceUnavailableException('VetX is not configured (VETX_API_KEY missing)');
      this.vetxClient = new VetxClient({
        baseUrl: this.config.get<string>('VETX_API_URL', 'http://localhost:4003'),
        apiKey,
      });
    }
    return this.vetxClient;
  }

  async get(merchantId: string) {
    const merchant = await this.findMerchant(merchantId);
    if (!merchant.vetxCaseId) return { ...merchant, vetxCase: null };
    try {
      return { ...merchant, vetxCase: await this.vetx.getKycCase(merchant.vetxCaseId) };
    } catch (err) {
      // Local KYB state is still meaningful if VetX is briefly unreachable.
      return { ...merchant, vetxCase: null, vetxError: describe(err) };
    }
  }

  async start(merchantId: string, dto: StartKybDto) {
    const merchant = await this.prisma.merchant.findUnique({
      where: { id: merchantId },
      select: { ...kybSelect, slug: true, type: true },
    });
    if (!merchant) throw new NotFoundException(`Merchant ${merchantId} not found`);
    if (merchant.kybStatus === 'APPROVED') throw new ConflictException('Merchant is already KYB-approved');
    if (merchant.kybStatus === 'PENDING' || merchant.kybStatus === 'IN_REVIEW') {
      throw new ConflictException(`KYB is already in progress (VetX case ${merchant.vetxCaseId})`);
    }

    const { entityType, tierCode, additional, ...business } = dto;
    const kycCase = await this.callVetx(() =>
      this.vetx.createKycCase({
        subjectType: 'BUSINESS',
        kybEntityType: entityType,
        tierCode,
        verificationType: 'BUSINESS_VERIFICATION',
        externalRef: merchant.id,
        subject: {
          ...business,
          ...additional,
          transactMerchant: { id: merchant.id, name: merchant.name, slug: merchant.slug, type: merchant.type },
        },
      }),
    );

    // Conditional on the state we checked, so two concurrent starts can't both
    // attach a case; the loser's VetX case is left orphaned and logged.
    const { count } = await this.prisma.merchant.updateMany({
      where: { id: merchant.id, kybStatus: { in: ['NOT_STARTED', 'REJECTED'] } },
      data: {
        vetxCaseId: kycCase.id,
        kybStatus: kybStatusFromCase(kycCase.status),
        kybReason: null,
        kybDecidedAt: null,
      },
    });
    if (!count) {
      this.logger.warn(`Merchant ${merchant.id}: KYB started concurrently; VetX case ${kycCase.id} is unused`);
      throw new ConflictException('KYB was started concurrently for this merchant; reload and retry');
    }
    return { ...(await this.findMerchant(merchant.id)), vetxCase: kycCase };
  }

  async submitDocument(merchantId: string, documentType: KycDocumentType, dto: SubmitKybDocumentDto) {
    const merchant = await this.findMerchant(merchantId);
    if (!merchant.vetxCaseId) throw new ConflictException('KYB has not been started for this merchant');
    return this.callVetx(() => this.vetx.submitDocument(merchant.vetxCaseId!, documentType, dto));
  }

  /** Pull the case from VetX and apply it — recovery path for missed webhooks. */
  async sync(merchantId: string) {
    const merchant = await this.findMerchant(merchantId);
    if (!merchant.vetxCaseId) throw new ConflictException('KYB has not been started for this merchant');
    const kycCase = await this.callVetx(() => this.vetx.getKycCase(merchant.vetxCaseId!));
    await this.applyCaseState(kycCase.id, kycCase.status, latestReason(kycCase), kycCase.completedAt);
    return { ...(await this.findMerchant(merchantId)), vetxCase: kycCase };
  }

  /**
   * Mirror a VetX case status onto the merchant that owns that case. Never
   * moves a merchant out of a final state: VetX decisions are final, so a
   * non-final status arriving afterwards is a late/retried webhook.
   * Returns false when no merchant is (still) on this case.
   */
  async applyCaseState(caseId: string, status: KycCaseStatus, reason?: string | null, decidedAt?: string | null) {
    const kybStatus = kybStatusFromCase(status);
    const isFinal = FINAL_KYB_STATUSES.includes(kybStatus);
    const { count } = await this.prisma.merchant.updateMany({
      where: { vetxCaseId: caseId, kybStatus: { notIn: FINAL_KYB_STATUSES } },
      data: {
        kybStatus,
        kybReason: reason ?? null,
        kybDecidedAt: isFinal ? (decidedAt ? new Date(decidedAt) : new Date()) : null,
      },
    });
    if (count) this.logger.log(`VetX case ${caseId} → merchant KYB ${kybStatus}`);
    return count > 0;
  }

  private async findMerchant(merchantId: string) {
    const merchant = await this.prisma.merchant.findUnique({ where: { id: merchantId }, select: kybSelect });
    if (!merchant) throw new NotFoundException(`Merchant ${merchantId} not found`);
    return merchant;
  }

  private async callVetx<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof VetxClientError && err.status >= 400 && err.status < 500) {
        // VetX's own validation/conflict message is the useful one for the admin.
        throw new BadGatewayException({ message: 'VetX rejected the request', vetxStatus: err.status, vetx: err.body });
      }
      throw new BadGatewayException(`VetX request failed: ${describe(err)}`);
    }
  }
}

function latestReason(kycCase: KycCase): string | null {
  return kycCase.decisions?.[0]?.reason ?? null;
}

function describe(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
