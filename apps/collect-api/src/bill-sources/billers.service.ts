import { Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { BillSourceMethod, CollectionRail, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { RedisPublisherService } from '../events/redis-publisher.service';

export class UpsertBillSourceConfigDto {
  @ApiProperty({ enum: BillSourceMethod }) @IsEnum(BillSourceMethod) method!: BillSourceMethod;
  @ApiProperty() @IsObject() config!: Record<string, unknown>;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional({ description: "Set this method as the Biller's active source method" })
  @IsOptional() @IsBoolean() setActive?: boolean;
}

export class UpsertRailConfigDto {
  @ApiProperty({ enum: CollectionRail }) @IsEnum(CollectionRail) rail!: CollectionRail;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsObject() config?: Record<string, unknown>;
}

export class DiscoverBillDto {
  @ApiPropertyOptional() @IsOptional() @IsString() customerRef?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() externalBillId?: string;
}

@Injectable()
export class BillersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly publisher: RedisPublisherService,
  ) {}

  private async findBillerOrThrow(billerId: string) {
    const biller = await this.prisma.biller.findUnique({ where: { id: billerId } });
    if (!biller) throw new NotFoundException(`Biller ${billerId} not found`);
    return biller;
  }

  async upsertSourceConfig(billerId: string, dto: UpsertBillSourceConfigDto) {
    await this.findBillerOrThrow(billerId);

    const sourceConfig = await this.prisma.billSourceConfig.upsert({
      where: { billerId_method: { billerId, method: dto.method } },
      update: { config: dto.config as Prisma.InputJsonValue, isActive: dto.isActive ?? true },
      create: { billerId, method: dto.method, config: dto.config as Prisma.InputJsonValue, isActive: dto.isActive ?? true },
    });

    if (dto.setActive) {
      await this.prisma.biller.update({ where: { id: billerId }, data: { activeSourceMethod: dto.method } });
    }

    return sourceConfig;
  }

  async upsertRailConfig(billerId: string, dto: UpsertRailConfigDto) {
    const biller = await this.findBillerOrThrow(billerId);

    const railConfig = await this.prisma.billerCollectionRailConfig.upsert({
      where: { billerId_rail: { billerId, rail: dto.rail } },
      update: { isActive: dto.isActive ?? true, config: dto.config as Prisma.InputJsonValue | undefined },
      create: { billerId, rail: dto.rail, isActive: dto.isActive ?? true, config: dto.config as Prisma.InputJsonValue | undefined },
    });

    await this.publisher.publishBillerRailConfigured({
      billerId,
      organizationId: biller.organizationId,
      billerName: biller.name,
      billerCode: biller.code,
      rail: dto.rail,
      isActive: railConfig.isActive,
    });

    return railConfig;
  }
}
