import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';
import { jwtVerify } from 'jose';
import { MerchantAuthService, pkceChallenge } from './merchant-auth.service';

jest.mock('jose', () => ({ createRemoteJWKSet: jest.fn(() => ({})), jwtVerify: jest.fn() }));

const env: Record<string, string> = {
  WSO2_CLIENT_ID: 'client',
  WSO2_CLIENT_SECRET: 'secret',
  WSO2_REDIRECT_URI: 'https://sandbox.example/merchant/callback',
  WSO2_AUTHORIZE_URL: 'https://idp.example/authorize',
  WSO2_TOKEN_URL: 'https://idp.example/token',
  WSO2_JWKS_URL: 'https://idp.example/jwks',
  WSO2_ISSUER: 'https://idp.example/token',
};
const config = { get: (k: string, d?: string) => env[k] ?? d, getOrThrow: (k: string) => env[k] };
const verifier = () => randomBytes(32).toString('base64url');

describe('MerchantAuthService OIDC (PKCE + nonce)', () => {
  const jwt = new JwtService({ secret: 'x'.repeat(64), signOptions: { expiresIn: '8h' } });
  const prisma = {
    merchantUser: {
      findUnique: jest
        .fn()
        .mockResolvedValue({ id: 'u1', merchantId: 'm1', email: 'a@b.co', role: 'ADMIN', status: 'ACTIVE' }),
    },
  };
  const service = new MerchantAuthService(prisma as never, jwt, config as never);
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true, json: async () => ({ id_token: 'idt' }) });
    global.fetch = fetchMock as never;
    (jwtVerify as jest.Mock).mockReset();
  });

  function start() {
    const codeVerifier = verifier();
    const nonce = verifier();
    const { url } = service.getAuthorizeUrl(pkceChallenge(codeVerifier), nonce);
    const state = new URL(url).searchParams.get('state')!;
    return { codeVerifier, nonce, url: new URL(url), state };
  }

  it('sends an S256 challenge and the nonce to the IdP', () => {
    const { url, codeVerifier, nonce } = start();
    expect(url.searchParams.get('code_challenge')).toBe(pkceChallenge(codeVerifier));
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('nonce')).toBe(nonce);
  });

  it('completes sign-in when verifier and nonce match, passing the verifier to the token exchange', async () => {
    const { state, codeVerifier, nonce } = start();
    (jwtVerify as jest.Mock).mockResolvedValue({ payload: { email: 'A@B.co', nonce } });
    const res = await service.handleOidcCallback('code', state, codeVerifier);
    expect(res.user).toMatchObject({ id: 'u1', merchantId: 'm1' });
    expect(new URLSearchParams(fetchMock.mock.calls[0][1].body).get('code_verifier')).toBe(codeVerifier);
  });

  it('rejects a callback from a browser that did not start the sign-in (wrong verifier)', async () => {
    const { state } = start();
    await expect(service.handleOidcCallback('code', state, verifier())).rejects.toThrow(UnauthorizedException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects an id_token issued for a different sign-in (nonce mismatch)', async () => {
    const { state, codeVerifier } = start();
    (jwtVerify as jest.Mock).mockResolvedValue({ payload: { email: 'a@b.co', nonce: 'someone-elses' } });
    await expect(service.handleOidcCallback('code', state, codeVerifier)).rejects.toThrow(/does not belong/);
  });

  it('rejects a state that was not issued by this service', async () => {
    const forged = new JwtService({ secret: 'y'.repeat(64) }).sign({ purpose: 'oidc-state', cc: 'c', nonce: 'n' });
    await expect(service.handleOidcCallback('code', forged, verifier())).rejects.toThrow(/expired login attempt/);
  });
});
