import { BadRequestException } from '@nestjs/common';
import { keepMaskedSecrets } from './merchants.service';

describe('keepMaskedSecrets', () => {
  const M = '••••••••';
  it('keeps the stored secret when the mask is sent back', () => {
    expect(keepMaskedSecrets({ apiKey: M, url: 'https://x' }, { apiKey: 'real', url: 'old' }))
      .toEqual({ apiKey: 'real', url: 'https://x' });
  });
  it('handles nested objects', () => {
    expect(keepMaskedSecrets({ sftp: { password: M, host: 'h' } }, { sftp: { password: 'p', host: 'old' } }))
      .toEqual({ sftp: { password: 'p', host: 'h' } });
  });
  it('rejects a mask with nothing stored', () => {
    expect(() => keepMaskedSecrets({ apiKey: M }, undefined)).toThrow(BadRequestException);
    expect(() => keepMaskedSecrets({ apiKey: M }, { apiKey: M })).toThrow(BadRequestException);
  });
  it('passes real values through', () => {
    expect(keepMaskedSecrets({ apiKey: 'new' }, { apiKey: 'old' })).toEqual({ apiKey: 'new' });
  });
});
