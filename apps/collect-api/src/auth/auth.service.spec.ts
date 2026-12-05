import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('Collect current session', () => {
  it('selects only public identity and active organization memberships for the authenticated user', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'u', email: 'user@test.invalid', isActive: true, memberships: [] });
    const service = new AuthService({ systemUser: { findUnique } } as never, {} as never);
    expect(await service.currentUser('u')).toEqual({ id: 'u', email: 'user@test.invalid', memberships: [] });
    const query = findUnique.mock.calls[0][0];
    expect(query.where).toEqual({ id: 'u' });
    expect(query.select.passwordHash).toBeUndefined();
    expect(query.select.memberships.where).toEqual({ isActive: true, organization: { isActive: true } });
  });
  it.each([null, { id: 'u', isActive: false }])('rejects missing or disabled users', async user => {
    const service = new AuthService({ systemUser: { findUnique: jest.fn().mockResolvedValue(user) } } as never, {} as never);
    await expect(service.currentUser('u')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
