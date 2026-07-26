import { GOLINK_STREAM_NAMES } from '@golink-suite/domain-events';
import { RedisPublisherService } from './redis-publisher.service';

const xaddMock = jest.fn();
const onMock = jest.fn();
const quitMock = jest.fn();

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    xadd: xaddMock,
    on: onMock,
    quit: quitMock,
  }));
});

function makeConfigMock(url?: string) {
  return { get: jest.fn().mockReturnValue(url ?? 'redis://localhost:6379') };
}

describe('RedisPublisherService (collect-api)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('publishes a well-formed collect.biller.rail_configured event onto the Collect stream', async () => {
    const service = new RedisPublisherService(makeConfigMock() as never);
    service.onModuleInit();

    await service.publishBillerRailConfigured({
      billerId: 'biller-1',
      organizationId: 'org-1',
      billerName: 'Test Biller',
      billerCode: 'TEST-BILLER-1',
      rail: 'MPESA',
      isActive: true,
    });

    expect(xaddMock).toHaveBeenCalledTimes(1);
    const [stream, id, field, json] = xaddMock.mock.calls[0];
    expect(stream).toBe(GOLINK_STREAM_NAMES.COLLECT);
    expect(id).toBe('*');
    expect(field).toBe('event');

    const event = JSON.parse(json);
    expect(event.type).toBe('collect.biller.rail_configured');
    expect(event.source).toBe('collect-api');
    expect(event.subject).toBe('biller:biller-1');
    expect(event.payload).toEqual({
      billerId: 'biller-1',
      organizationId: 'org-1',
      billerName: 'Test Biller',
      billerCode: 'TEST-BILLER-1',
      rail: 'MPESA',
      isActive: true,
    });
  });

  it('swallows a publish failure rather than throwing (fire-and-forget)', async () => {
    xaddMock.mockRejectedValue(new Error('connection reset'));
    const service = new RedisPublisherService(makeConfigMock() as never);
    service.onModuleInit();

    await expect(
      service.publishBillerRailConfigured({
        billerId: 'biller-1',
        organizationId: 'org-1',
        billerName: 'Test Biller',
        billerCode: 'TEST-BILLER-1',
        rail: 'MPESA',
        isActive: true,
      }),
    ).resolves.toBeUndefined();
  });

  it('closes the Redis connection on module destroy', async () => {
    const service = new RedisPublisherService(makeConfigMock() as never);
    service.onModuleInit();

    await service.onModuleDestroy();

    expect(quitMock).toHaveBeenCalledTimes(1);
  });
});
