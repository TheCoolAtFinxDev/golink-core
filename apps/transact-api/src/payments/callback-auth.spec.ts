import { UnauthorizedException } from '@nestjs/common';
import { authenticateCallback } from './callback-auth';

describe('Callback credential contract', () => {
  const key = 'unique-random-deployment-secret-at-least-32-characters';
  const previous = process.env['PSP_CALLBACK_CREDENTIALS'];
  beforeEach(() => { process.env['PSP_CALLBACK_CREDENTIALS'] = JSON.stringify([{ rail: 'CPAY', merchantId: 'merchant', key }]); });
  afterAll(() => { if (previous === undefined) delete process.env['PSP_CALLBACK_CREDENTIALS']; else process.env['PSP_CALLBACK_CREDENTIALS'] = previous; });
  it('accepts exactly the configured merchant and rail', () => {
    expect(authenticateCallback('CPAY', 'merchant', key)).toBe('merchant');
    expect(() => authenticateCallback('MPESA', 'merchant', key)).toThrow(UnauthorizedException);
    expect(() => authenticateCallback('CPAY', 'other', key)).toThrow(UnauthorizedException);
  });
  it.each([undefined, '', 'wrong', ['duplicate', key]])('rejects missing, wrong or multiple credentials (%p)', provided => {
    expect(() => authenticateCallback('CPAY', 'merchant', provided)).toThrow(UnauthorizedException);
  });
  it.each(['', '{broken', 'null', '{}', '[null]', JSON.stringify([{ rail: 'CPAY', merchantId: 'merchant', key: 'short' }])])('fails closed for missing or invalid configuration (%s)', config => {
    process.env['PSP_CALLBACK_CREDENTIALS'] = config;
    expect(() => authenticateCallback('CPAY', 'merchant', key)).toThrow(UnauthorizedException);
  });
});
