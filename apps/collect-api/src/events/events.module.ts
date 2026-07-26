import { Module } from '@nestjs/common';
import { RedisConsumerService } from './redis-consumer.service';
import { RedisPublisherService } from './redis-publisher.service';

@Module({
  providers: [RedisConsumerService, RedisPublisherService],
  exports: [RedisPublisherService],
})
export class EventsModule {}
