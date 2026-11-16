import {
  Body,
  Controller,
  Get,
  BadRequestException,
  NotFoundException,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Res,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEnum, IsInt, IsObject, IsOptional, IsString, Length, Matches, Min } from 'class-validator';
import { Type } from 'class-transformer';
import type { Response } from 'express';
import { PaymentLinksService } from '../payment-links/payment-links.service';
import { PaymentsService } from '../payments/payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { assertMerchantCanTransact } from '../merchants/merchant-eligibility';
import { ThreeDsService } from '../three-ds/three-ds.service';
import type { IveriConfig } from '../psp/iveri/iveri.types';

class SubmitPaymentDto {
  @IsEnum(['CARD', 'MPESA', 'ECOCASH', 'EFT']) rail!: 'CARD' | 'MPESA' | 'ECOCASH' | 'EFT';
  @IsObject() payer!: Record<string, unknown>;
  // Accepted for backwards compatibility but ignored: on a collection the payee
  // is always the link's merchant, never something the payer chooses.
  @IsOptional() @IsObject() payee?: Record<string, unknown>;
  @IsOptional() @IsInt() @Min(1) amountMinor?: number;
  @IsOptional() @IsString() payerName?: string;
  @IsOptional() @IsString() payerEmail?: string;
}

/**
 * EFT on a payment link is a Nedbank CPS debit: Golink collects from the
 * payer's account in the next collection run, so CPS needs the account and
 * the payer must authorise the debit. Returns the normalised payer, or the
 * reason it can't be used. Exported for tests.
 */
export function eftPayer(payer: Record<string, unknown>): { payer: Record<string, unknown> } | { error: string } {
  const name = typeof payer['name'] === 'string' ? payer['name'].trim() : '';
  const bankCode = String(payer['bankCode'] ?? '').replace(/\s/g, '');
  const accountNumber = String(payer['accountNumber'] ?? '').replace(/\s/g, '');
  if (name.length < 2) return { error: 'Account holder name is required for EFT' };
  if (!/^\d{6}$/.test(bankCode)) return { error: 'EFT needs your bank branch code (6 digits)' };
  if (!/^\d{6,16}$/.test(accountNumber)) return { error: 'EFT needs your bank account number (6–16 digits)' };
  if (payer['debitAuthorised'] !== true) return { error: 'You must authorise the debit from your account to pay by EFT' };
  return { payer: { ...payer, name, bankCode, accountNumber, debitAuthorisedAt: new Date().toISOString() } };
}

class InitCardDto {
  @IsString() @Matches(/^\d{12,19}$/, { message: 'pan must be 12–19 digits' }) pan!: string;
  @IsString() @Length(4, 4) @Matches(/^\d{4}$/) expiryMMYY!: string;
  @IsOptional() @IsString() @Length(3, 4) @Matches(/^\d{3,4}$/) cvv?: string;
  @IsOptional() @IsString() payerName?: string;
  @IsOptional() @IsString() payerEmail?: string;
  @IsOptional() @IsString() payerPhone?: string;
  // Card init is a native form POST (urlencoded), so the amount arrives as a string.
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) amountMinor?: number;
}

@ApiTags('Public Pay')
@Controller('pay')
export class PublicPayController {
  constructor(
    private readonly paymentLinks: PaymentLinksService,
    private readonly payments: PaymentsService,
    private readonly prisma: PrismaService,
    private readonly threeDs: ThreeDsService,
  ) {}

  private async validateLink(shortCode: string) {
    const link = await this.paymentLinks.findByShortCode(shortCode);
    if (link.status !== 'ACTIVE') {
      throw new UnprocessableEntityException(`This payment link is ${link.status.toLowerCase()}`);
    }
    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      await this.prisma.paymentLink.update({ where: { id: link.id }, data: { status: 'EXPIRED' } });
      throw new UnprocessableEntityException('This payment link has expired');
    }
    assertMerchantCanTransact(
      await this.prisma.merchant.findUnique({
        where: { id: link.merchantId },
        select: { id: true, status: true, kybStatus: true },
      }),
    );
    return link;
  }

  @Get(':shortCode')
  @ApiOperation({ summary: 'Get payment link details for the payer page' })
  async getLink(@Param('shortCode') shortCode: string) {
    const link = await this.validateLink(shortCode);
    return {
      id: link.id,
      shortCode: link.shortCode,
      title: link.title,
      description: link.description,
      amountMinor: link.amountMinor,
      currency: link.currency,
      allowedRails: link.allowedRails,
      recipientName: link.recipientName,
      expiresAt: link.expiresAt,
      status: link.status,
    };
  }

  // ---------------------------------------------------------------------------
  // POST /pay/:shortCode/init-card  —  CARD payments go through 3DS, return HTML
  // ---------------------------------------------------------------------------

  @Post(':shortCode/init-card')
  @ApiOperation({ summary: 'Initiate a card payment via 3DS for a payment link' })
  async initCard(
    @Param('shortCode') shortCode: string,
    @Body() dto: InitCardDto,
    @Res() res: Response,
  ) {
    const link = await this.validateLink(shortCode);

    if (link.allowedRails.length > 0 && !link.allowedRails.includes('CARD' as any)) {
      throw new UnprocessableEntityException('Card payments are not allowed for this link');
    }

    const amountMinor = link.amountMinor ?? dto.amountMinor;
    if (!amountMinor) {
      throw new UnprocessableEntityException('Amount is required for open payment links');
    }

    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId: link.merchantId, rail: 'CARD' } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException('Card payments are not configured for this merchant');
    }

    const apiClient = await this.prisma.apiClient.findFirst({ where: { merchantId: link.merchantId } });

    const instruction = await this.prisma.paymentInstruction.create({
      data: {
        merchantId: link.merchantId,
        apiClientId: apiClient?.id ?? '',
        direction: 'DEBIT',
        rail: 'CARD',
        sourceSystem: 'OTHER',
        idempotencyKey: `paylink:${link.id}:${Date.now()}:${Math.random().toString(36).slice(2)}`,
        payer: {
          name: dto.payerName ?? 'Customer',
          ...(dto.payerEmail ? { email: dto.payerEmail } : {}),
          ...(dto.payerPhone ? { phone: dto.payerPhone } : {}),
        },
        payee: { name: link.recipientName ?? 'Merchant' },
        amount: amountMinor / 100,
        currency: link.currency,
        description: link.title,
        metadata: { paymentLinkId: link.id },
        status: 'PENDING',
      },
    });

    const execution = await this.prisma.paymentExecution.create({
      data: {
        paymentInstructionId: instruction.id,
        attempt: 1,
        pspRail: 'CARD',
        pspMerchantConfigId: pspConfig.id,
        requestPayload: {},
        status: 'PENDING',
      },
    });

    await this.paymentLinks.incrementUseCount(link.id);

    const { html, proxyClientId } = await this.threeDs.initiateSession({
      merchantId: link.merchantId,
      merchantPspConfigId: pspConfig.id,
      pspConfig: pspConfig.config as unknown as IveriConfig,
      paymentInstructionId: instruction.id,
      paymentExecutionId: execution.id,
      pan: dto.pan,
      expiryMMYY: dto.expiryMMYY,
      cvv: dto.cvv,
      amountMinor,
      currency: link.currency,
      kind: 'ADHOC',
    });

    // Set proxy client ID so subsequent portal proxy requests can find the iVeri session cookie
    res.cookie('gk3dsproxy', proxyClientId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/api/3ds/portal',
      maxAge: 30 * 60 * 1000,
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
  }

  // ---------------------------------------------------------------------------
  // POST /pay/:shortCode/submit  —  Non-card rails (MPESA, ECOCASH, EFT)
  // ---------------------------------------------------------------------------

  @Post(':shortCode/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a non-card payment against a payment link' })
  async submit(
    @Param('shortCode') shortCode: string,
    @Body() dto: SubmitPaymentDto,
  ) {
    if (dto.rail === 'CARD') {
      throw new UnprocessableEntityException(
        'Use POST /pay/:shortCode/init-card for card payments — 3DS required',
      );
    }

    const link = await this.validateLink(shortCode);

    if (link.allowedRails.length > 0 && !link.allowedRails.includes(dto.rail as any)) {
      throw new UnprocessableEntityException(`Payment rail ${dto.rail} is not allowed for this link`);
    }

    const amountMinor = link.amountMinor ?? dto.amountMinor;
    if (!amountMinor) {
      throw new UnprocessableEntityException('Amount is required for open payment links');
    }

    let payer = dto.payer;
    if (dto.rail === 'EFT') {
      const checked = eftPayer(dto.payer);
      if ('error' in checked) throw new BadRequestException(checked.error);
      payer = checked.payer;
    }

    const result = await this.payments.adminCreate({
      merchantId: link.merchantId,
      direction: 'DEBIT',
      rail: dto.rail,
      amountMinor,
      currency: link.currency,
      payer,
      payee: { name: link.recipientName ?? 'Merchant' },
      description: link.title,
      paymentLinkId: link.id,
    });

    await this.paymentLinks.incrementUseCount(link.id);

    return {
      paymentId: result.id,
      status: result.status,
      rail: dto.rail,
      amountMinor,
      currency: link.currency,
    };
  }

  // ---------------------------------------------------------------------------
  // GET /pay/:shortCode/payments/:paymentId  —  status for the payer's result page
  // ---------------------------------------------------------------------------

  @Get(':shortCode/payments/:paymentId')
  @ApiOperation({ summary: 'Status of a payment made through this link (for result-page polling)' })
  async paymentStatus(
    @Param('shortCode') shortCode: string,
    @Param('paymentId', new ParseUUIDPipe()) paymentId: string,
  ) {
    // Deliberately not validateLink(): a payer must still see the outcome
    // after the link expires or reaches its use limit.
    const link = await this.paymentLinks.findByShortCode(shortCode);
    const payment = await this.prisma.paymentInstruction.findFirst({
      where: { id: paymentId, merchantId: link.merchantId, metadata: { path: ['paymentLinkId'], equals: link.id } },
      select: { id: true, status: true, rail: true, amount: true, currency: true, updatedAt: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return {
      paymentId: payment.id,
      status: payment.status,
      rail: payment.rail,
      amountMinor: Math.round(Number(payment.amount) * 100),
      currency: payment.currency,
      updatedAt: payment.updatedAt,
    };
  }
}
