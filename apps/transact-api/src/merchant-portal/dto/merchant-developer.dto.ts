import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsIn, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

// Merchants may only label their own integrations; GOLINK_COLLECT marks
// Golink's internal traffic and stays staff-issued.
export const SELF_SERVICE_SOURCE_SYSTEMS = ['MERCHANT_POS', 'ODOO_ERP', 'OTHER'] as const;

export class CreateMerchantApiKeyDto {
  @ApiProperty({ example: 'Online store' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @ApiProperty({ enum: SELF_SERVICE_SOURCE_SYSTEMS })
  @IsIn(SELF_SERVICE_SOURCE_SYSTEMS)
  sourceSystem!: (typeof SELF_SERVICE_SOURCE_SYSTEMS)[number];
}

export class CreateMerchantWebhookDto {
  @ApiProperty({ example: 'https://shop.example.com/webhooks/golink' })
  @IsUrl({ protocols: ['https'], require_protocol: true }, { message: 'url must be an https URL' })
  url!: string;

  @ApiProperty({ example: ['payment.succeeded', 'payment.failed'], description: 'Event types, or ["*"] for all' })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  events!: string[];
}
