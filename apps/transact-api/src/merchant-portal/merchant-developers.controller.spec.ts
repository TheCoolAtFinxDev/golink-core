import { ForbiddenException } from '@nestjs/common';
import { MerchantDevelopersController } from './merchant-developers.controller';

const admin = { id: 'u1', merchantId: 'm1', email: 'a@b.co', name: 'A', role: 'ADMIN' as const };
const viewer = { ...admin, id: 'u2', role: 'VIEWER' as const };

function setup() {
  const prisma = { apiClient: { findMany: jest.fn().mockResolvedValue([]) } };
  const merchants = {
    generateApiKey: jest.fn().mockResolvedValue({ client: { id: 'k1' }, rawKey: 'glk_test_x' }),
    revokeApiKey: jest.fn().mockResolvedValue({ id: 'k1', isActive: false, keyHash: 'secret-hash' }),
  };
  const webhooks = {
    list: jest.fn(),
    register: jest.fn(),
    deactivate: jest.fn(),
    listDeliveries: jest.fn(),
    redeliver: jest.fn(),
  };
  const controller = new MerchantDevelopersController(prisma as never, merchants as never, webhooks as never);
  return { prisma, merchants, webhooks, controller };
}

describe('MerchantDevelopersController', () => {
  it("lists only the session merchant's keys, without hashes", async () => {
    const { prisma, controller } = setup();
    await controller.listKeys({ user: viewer });
    const args = prisma.apiClient.findMany.mock.calls[0][0];
    expect(args.where).toEqual({ merchantId: 'm1' });
    expect(args.select).not.toHaveProperty('keyHash');
  });

  it.each([
    [
      'createKey',
      (c: MerchantDevelopersController) => c.createKey({ user: viewer }, { name: 'x', sourceSystem: 'OTHER' }),
    ],
    ['revokeKey', (c: MerchantDevelopersController) => c.revokeKey({ user: viewer }, 'k1')],
    [
      'createWebhook',
      (c: MerchantDevelopersController) => c.createWebhook({ user: viewer }, { url: 'https://x', events: ['*'] }),
    ],
    ['deleteWebhook', (c: MerchantDevelopersController) => c.deleteWebhook({ user: viewer }, 'w1')],
    ['redeliver', (c: MerchantDevelopersController) => c.redeliver({ user: viewer }, 'w1', 'd1')],
  ])('refuses %s for a VIEWER', async (_name, call) => {
    const { controller, merchants, webhooks } = setup();
    // Sync and async handlers alike must refuse.
    await expect((async () => call(controller))()).rejects.toThrow(ForbiddenException);
    expect(merchants.generateApiKey).not.toHaveBeenCalled();
    expect(webhooks.register).not.toHaveBeenCalled();
  });

  it('creates keys and webhooks for the session merchant only', async () => {
    const { controller, merchants, webhooks } = setup();
    await controller.createKey({ user: admin }, { name: 'Shop', sourceSystem: 'MERCHANT_POS' });
    expect(merchants.generateApiKey).toHaveBeenCalledWith('m1', { name: 'Shop', sourceSystem: 'MERCHANT_POS' });
    await controller.createWebhook({ user: admin }, { url: 'https://shop.example/h', events: ['*'] });
    expect(webhooks.register).toHaveBeenCalledWith('m1', 'https://shop.example/h', ['*']);
  });

  it('returns only id and state when revoking', async () => {
    const { controller } = setup();
    await expect(controller.revokeKey({ user: admin }, 'k1')).resolves.toEqual({ id: 'k1', isActive: false });
  });
});
