import { apiKeyEnvironment, apiKeyPrefix } from './key-environment';

describe('apiKeyEnvironment', () => {
  const original = process.env['NODE_ENV'];
  afterEach(() => (process.env['NODE_ENV'] = original));

  it('uses live keys only in production', () => {
    process.env['NODE_ENV'] = 'production';
    expect(apiKeyPrefix()).toBe('vtx_live_');
  });

  it.each(['sandbox', 'development', undefined])('uses test keys for NODE_ENV=%s', (env) => {
    if (env === undefined) delete process.env['NODE_ENV'];
    else process.env['NODE_ENV'] = env;
    expect(apiKeyEnvironment()).toBe('test');
  });
});
