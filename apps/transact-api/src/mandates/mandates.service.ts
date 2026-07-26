import { BadRequestException, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PspRegistryService } from '../psp/psp-registry.service';
import { CreateMandateDto } from './dto/create-mandate.dto';

@Injectable()
export class MandatesService {
  private readonly logger = new Logger(MandatesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pspRegistry: PspRegistryService,
  ) {}

  async create(merchantId: string, dto: CreateMandateDto) {
    const pspConfig = await this.prisma.merchantPspConfig.findFirst({
      where: { merchantId, rail: 'MPESA', isActive: true },
    });
    if (!pspConfig) {
      throw new NotFoundException('No active M-PESA PSP config found for this merchant');
    }

    const provider = this.pspRegistry.get('MPESA');
    if (!provider.createMandate) {
      throw new BadRequestException('M-PESA mandate creation not supported');
    }

    const thirdPartyReference = dto.reference.replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);
    if (!thirdPartyReference) {
      throw new BadRequestException('reference must contain alphanumeric characters');
    }

    const result = await provider.createMandate({
      merchantId,
      customerPhone: dto.customerPhone,
      agreedTC: dto.agreedTC,
      thirdPartyReference,
      pspConfig: pspConfig.config as Record<string, unknown>,
      frequency: dto.frequency,
      firstPaymentDate: dto.firstPaymentDate,
      startRangeOfDays: dto.startRangeOfDays,
      endRangeOfDays: dto.endRangeOfDays,
      expiryDate: dto.expiryDate,
    });

    if (!result.success) {
      throw new BadRequestException(result.failureReason ?? 'Mandate creation failed');
    }

    const stored = await this.prisma.storedPaymentMethod.create({
      data: {
        merchantId,
        kind: 'MPESA_MANDATE',
        walletRail: 'MPESA',
        mobileNumber: dto.customerPhone,
        mandateId: result.mandateId,
        msisdnToken: result.msisdnToken,
        mandateReference: thirdPartyReference,
        customerId: dto.customerId,
      },
    });

    this.logger.log(`Mandate created storedPaymentMethodId=${stored.id} merchantId=${merchantId} mandateId=${result.mandateId}`);

    return {
      id: stored.id,
      mandateId: result.mandateId,
      msisdnToken: result.msisdnToken,
      reference: thirdPartyReference,
      customerPhone: dto.customerPhone,
      frequency: dto.frequency,
      expiryDate: dto.expiryDate,
      createdAt: stored.createdAt,
    };
  }

  async findAll(merchantId: string) {
    return this.prisma.storedPaymentMethod.findMany({
      where: { merchantId, kind: 'MPESA_MANDATE', isActive: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        mandateId: true,
        mandateReference: true,
        mobileNumber: true,
        customerId: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async queryBeneficiary(merchantId: string, customerPhone: string) {
    const pspConfig = await this.prisma.merchantPspConfig.findFirst({
      where: { merchantId, rail: 'MPESA', isActive: true },
    });
    if (!pspConfig) throw new NotFoundException('No active M-PESA PSP config found for this merchant');

    const provider = this.pspRegistry.get('MPESA');
    if (!provider.queryBeneficiary) throw new BadRequestException('Beneficiary query not supported');

    return provider.queryBeneficiary({
      merchantId,
      customerPhone,
      pspConfig: pspConfig.config as Record<string, unknown>,
    });
  }

  async checkMandate(merchantId: string, id: string, balanceAmount?: number) {
    const mandate = await this.prisma.storedPaymentMethod.findFirst({
      where: { id, merchantId, kind: 'MPESA_MANDATE', isActive: true },
    });
    if (!mandate) throw new NotFoundException(`Mandate ${id} not found`);

    const pspConfig = await this.prisma.merchantPspConfig.findFirst({
      where: { merchantId, rail: 'MPESA', isActive: true },
    });
    if (!pspConfig) throw new NotFoundException('No active M-PESA PSP config found for this merchant');

    const provider = this.pspRegistry.get('MPESA');
    if (!provider.queryDirectDebit) throw new BadRequestException('Direct debit query not supported');

    const config = pspConfig.config as Record<string, unknown>;
    const currency = (config['currency'] as string | undefined) ?? 'LSL';

    return provider.queryDirectDebit({
      merchantId,
      mandateId: mandate.mandateId!,
      msisdnToken: mandate.msisdnToken!,
      mandateReference: mandate.mandateReference!,
      currency,
      checkBalance: balanceAmount !== undefined,
      balanceAmount,
      customerMsisdn: mandate.mobileNumber ?? undefined,
      pspConfig: config,
    });
  }

  async cancel(merchantId: string, id: string) {
    const mandate = await this.prisma.storedPaymentMethod.findFirst({
      where: { id, merchantId, kind: 'MPESA_MANDATE' },
    });
    if (!mandate) throw new NotFoundException(`Mandate ${id} not found`);

    const pspConfig = await this.prisma.merchantPspConfig.findFirst({
      where: { merchantId, rail: 'MPESA', isActive: true },
    });

    if (pspConfig && mandate.mandateId && mandate.msisdnToken && mandate.mandateReference) {
      const provider = this.pspRegistry.get('MPESA');
      if (provider.cancelDirectDebit) {
        const result = await provider.cancelDirectDebit({
          merchantId,
          mandateId: mandate.mandateId,
          msisdnToken: mandate.msisdnToken,
          mandateReference: mandate.mandateReference,
          customerMsisdn: mandate.mobileNumber ?? undefined,
          pspConfig: pspConfig.config as Record<string, unknown>,
        });

        if (!result.success) {
          throw new BadRequestException(result.failureReason ?? 'Failed to cancel mandate on M-PESA');
        }
      }
    }

    await this.prisma.storedPaymentMethod.update({
      where: { id },
      data: { isActive: false },
    });

    this.logger.log(`Mandate cancelled id=${id} merchantId=${merchantId}`);
    return { id, cancelled: true };
  }
}
