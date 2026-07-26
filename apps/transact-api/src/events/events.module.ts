import { Module } from '@nestjs/common';
import { RedisPublisherService } from './redis-publisher.service';
import { RedisConsumerService } from './redis-consumer.service';

@Module({
  providers: [RedisPublisherService, RedisConsumerService],
  exports: [RedisPublisherService],
})
export class EventsModule {}
