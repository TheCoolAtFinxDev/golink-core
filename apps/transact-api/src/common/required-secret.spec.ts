import { requiredSecret } from './required-secret';

const config = (value?: string) => ({ get: () => value }) as never;

describe('requiredSecret', () => {
  it.each([undefined, '', 'short', 'glk-admin-jwt-secret-change-in-prod-but-long-enough-here'])(
    'refuses %p',
    (value) => {
      expect(() => requiredSecret(config(value), 'X_SECRET')).toThrow(/X_SECRET must be set/);
    },
  );

  it('accepts a long random value', () => {
    const value = 'a1'.repeat(32);
    expect(requiredSecret(config(value), 'X_SECRET')).toBe(value);
  });
});
