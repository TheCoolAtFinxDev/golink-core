import { createGolinkDomainEvent, GolinkEventType, parseDomainEvent } from '@golink-suite/domain-events';

describe('Durable event envelope validation', () => {
  const event = () => createGolinkDomainEvent(GolinkEventType.CollectBillerRailConfigured, 'collect-api', 'biller:1', {
    billerId: '1', organizationId: 'org', billerName: 'Biller', billerCode: 'B', rail: 'MPESA', isActive: true,
  });

  it('reads event field keys rather than confusing a field value with a key', () => {
    const value = { ...event(), version: 1 };
    expect(parseDomainEvent(['other', 'event', 'event', JSON.stringify(value)], 'collect-api')).toEqual(value);
  });

  it.each([[], ['event', ''], ['event', '{'], ['event', 'null']])('rejects malformed records for durable failure handling: %j', (...fields) => {
    expect(() => parseDomainEvent(fields as string[], 'collect-api')).toThrow();
  });

  it('rejects an event from the wrong producer', () => {
    expect(() => parseDomainEvent(['event', JSON.stringify(event())], 'transact-api')).toThrow();
  });

  it.each([0, -1, 1.5, '2'])('rejects invalid source versions: %s', version => {
    expect(() => parseDomainEvent(['event', JSON.stringify({ ...event(), version })], 'collect-api')).toThrow();
  });
});
