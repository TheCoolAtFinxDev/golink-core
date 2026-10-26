import { BadRequestException } from '@nestjs/common';
import { KybEntityType, KycSubjectType } from '../../generated/prisma';
import { resolveEntityType } from './kyc-cases.service';

describe('resolveEntityType', () => {
  it('defaults INDIVIDUAL subjects to the INDIVIDUAL checklist', () => {
    expect(resolveEntityType(KycSubjectType.INDIVIDUAL)).toBe(KybEntityType.INDIVIDUAL);
    expect(resolveEntityType(KycSubjectType.INDIVIDUAL, KybEntityType.INDIVIDUAL)).toBe(KybEntityType.INDIVIDUAL);
  });

  it('rejects a business entity type on an INDIVIDUAL subject', () => {
    expect(() => resolveEntityType(KycSubjectType.INDIVIDUAL, KybEntityType.COMPANY)).toThrow(BadRequestException);
  });

  it('rejects INDIVIDUAL on a BUSINESS subject', () => {
    expect(() => resolveEntityType(KycSubjectType.BUSINESS, KybEntityType.INDIVIDUAL)).toThrow(BadRequestException);
  });

  it('passes business types through, and leaves BUSINESS without a type checklist-less', () => {
    expect(resolveEntityType(KycSubjectType.BUSINESS, KybEntityType.TRUST)).toBe(KybEntityType.TRUST);
    expect(resolveEntityType(KycSubjectType.BUSINESS)).toBeUndefined();
  });
});
