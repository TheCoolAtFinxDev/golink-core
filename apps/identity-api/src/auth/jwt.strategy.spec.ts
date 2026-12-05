import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';

const config = new ConfigService({ JWT_SECRET: 'unit-test-secret' });

function prismaWith(user: Record<string, jest.Mock>) {
  return { user } as never;
}

describe('Identity JWT strategy provisioning', () => {
  it('rejects tokens without a subject', async () => {
    const strategy = new JwtStrategy(config, prismaWith({ findUnique: jest.fn() }));
    await expect(strategy.validate({ sub: '' } as never)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns the existing user for a known (issuer, subject) without writing', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'u1', email: 'a@b.c', isActive: true, externalSubject: 'sub-1' });
    const create = jest.fn();
    const strategy = new JwtStrategy(config, prismaWith({ findUnique, create }));
    const actor = await strategy.validate({ sub: 'sub-1', iss: 'https://idp.example', email: 'a@b.c' });
    expect(actor).toEqual({ userId: 'u1', email: 'a@b.c', subject: 'sub-1' });
    expect(findUnique).toHaveBeenCalledWith({
      where: { externalIssuer_externalSubject: { externalIssuer: 'https://idp.example', externalSubject: 'sub-1' } },
    });
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects disabled users', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'u1', email: 'a@b.c', isActive: false, externalSubject: 'sub-1' });
    const strategy = new JwtStrategy(config, prismaWith({ findUnique }));
    await expect(strategy.validate({ sub: 'sub-1', iss: 'https://idp.example' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('provisions a user on first sight of an (issuer, subject) pair', async () => {
    const findUnique = jest.fn()
      .mockResolvedValueOnce(null) // by (issuer, subject)
      .mockResolvedValueOnce(null); // by email
    const create = jest.fn().mockResolvedValue({ id: 'u2', email: 'new@b.c', isActive: true, externalSubject: 'sub-2' });
    const strategy = new JwtStrategy(config, prismaWith({ findUnique, create }));
    const actor = await strategy.validate({ sub: 'sub-2', iss: 'local', email: 'New@B.c ', name: 'New User' });
    expect(create).toHaveBeenCalledWith({
      data: { externalIssuer: 'local', externalSubject: 'sub-2', email: 'new@b.c', displayName: 'New User' },
    });
    expect(actor.userId).toBe('u2');
  });

  it('never links a new external subject to an email already owned by another identity', async () => {
    const findUnique = jest.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'other', externalIssuer: 'other-issuer', externalSubject: 'sub-x' });
    const create = jest.fn();
    const strategy = new JwtStrategy(config, prismaWith({ findUnique, create }));
    await expect(strategy.validate({ sub: 'sub-3', iss: 'local', email: 'taken@b.c' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects first-sight tokens without an email claim', async () => {
    const findUnique = jest.fn().mockResolvedValue(null);
    const strategy = new JwtStrategy(config, prismaWith({ findUnique }));
    await expect(strategy.validate({ sub: 'sub-4', iss: 'local' })).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
