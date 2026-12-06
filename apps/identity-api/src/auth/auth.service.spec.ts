import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('Identity current session', () => {
  it('selects only public identity fields and active memberships for the authenticated user', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'u', email: 'user@test.invalid', displayName: null, isActive: true, memberships: [] });
    const service = new AuthService({ user: { findUnique } } as never);
    expect(await service.currentUser('u')).toEqual({ id: 'u', email: 'user@test.invalid', displayName: null, memberships: [] });
    const query = findUnique.mock.calls[0][0];
    expect(query.where).toEqual({ id: 'u' });
    expect(query.select.externalSubject).toBeUndefined();
    expect(query.select.memberships.where).toEqual({ isActive: true, organization: { isActive: true } });
    expect(query.select.memberships.select.entitlements.where).toEqual({ isActive: true });
  });

  it.each([null, { id: 'u', isActive: false }])('rejects missing or disabled users', async (user) => {
    const service = new AuthService({ user: { findUnique: jest.fn().mockResolvedValue(user) } } as never);
    await expect(service.currentUser('u')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
