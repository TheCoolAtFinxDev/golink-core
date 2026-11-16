// A VetX instance only accepts keys minted for its own environment: the
// production instance takes vtx_live_ keys, every other instance (the current
// test/sandbox one, local dev) takes vtx_test_ keys. This keeps test keys and
// test data from ever authenticating against production, and vice versa.
export const apiKeyEnvironment = (): 'live' | 'test' => (process.env['NODE_ENV'] === 'production' ? 'live' : 'test');

export const apiKeyPrefix = () => `vtx_${apiKeyEnvironment()}_`;
