import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  Logger,
  Post,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { VETX_SIGNATURE_HEADER, verifyVetxWebhook } from '@golink-suite/vetx-client';
import type { KycCaseStatus } from '@golink-suite/vetx-client';
import { KybService } from './kyb.service';

interface DecidedEventData {
  caseId: string;
  externalRef: string | null;
  status: KycCaseStatus;
  reason: string | null;
  decidedAt: string;
}

// Receives VetX's outbound webhooks for Transact's VetxClient. Authenticated
// only by the HMAC signature (no API key / JWT), so it's excluded from the
// public Swagger docs.
@ApiExcludeController()
@Controller('vetx/webhooks')
export class VetxWebhookController {
  private readonly logger = new Logger(VetxWebhookController.name);

  constructor(
    private readonly kyb: KybService,
    private readonly config: ConfigService,
  ) {}

  @Post()
  @HttpCode(200)
  async receive(@Req() req: RawBodyRequest<Request>, @Headers(VETX_SIGNATURE_HEADER) signature?: string) {
    const secret = this.config.get<string>('VETX_WEBHOOK_SECRET');
    if (!secret) throw new ServiceUnavailableException('VETX_WEBHOOK_SECRET is not configured');
    if (!req.rawBody) throw new BadRequestException('Missing request body');

    let event;
    try {
      event = verifyVetxWebhook<DecidedEventData>(secret, req.rawBody, signature);
    } catch (err) {
      throw new UnauthorizedException((err as Error).message);
    }

    // Everything else (created, documents, tier changes) is informational for
    // Transact; acknowledging it stops VetX retrying.
    if (event.type === 'kyc_case.decided') {
      const { caseId, status, reason, decidedAt } = event.data;
      const applied = await this.kyb.applyCaseState(caseId, status, reason, decidedAt);
      if (!applied) this.logger.warn(`VetX event ${event.id}: no merchant awaiting case ${caseId}; ignored`);
    }
    return { received: true };
  }
}
