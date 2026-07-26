import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { BillersController } from './billers.controller';
import { BillersService } from './billers.service';
import { BillDiscoveryService } from './bill-discovery.service';
import { BillSourceRegistryService } from './bill-source-registry.service';
import { CollectUploadBillProvider } from './collect-upload.provider';
import { QueryApiBillProvider } from './query-api.provider';
import { SftpFileBillProvider } from './sftp-file.provider';

@Module({
  imports: [EventsModule],
  controllers: [BillersController],
  providers: [
    BillersService,
    BillDiscoveryService,
    BillSourceRegistryService,
    CollectUploadBillProvider,
    QueryApiBillProvider,
    SftpFileBillProvider,
  ],
})
export class BillSourcesModule {}
