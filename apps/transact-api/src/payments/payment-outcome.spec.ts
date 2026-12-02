import { providerOutcome } from './payment-outcome';

describe('providerOutcome', () => {
  it('reads M-PESA codes', () => {
    expect(providerOutcome({ output_ResponseCode: 'INS-2006', output_ResponseDesc: 'Insufficient balance' }))
      .toEqual({ code: 'INS-2006', message: 'Insufficient balance' });
  });
  it('looks one level down', () => {
    expect(providerOutcome({ data: { errorCode: 51, errorMessage: 'Declined' } })).toEqual({ code: '51', message: 'Declined' });
  });
  it('copes with nothing useful', () => {
    expect(providerOutcome(null)).toEqual({ code: undefined, message: undefined });
    expect(providerOutcome({})).toEqual({ code: undefined, message: undefined });
  });
});
