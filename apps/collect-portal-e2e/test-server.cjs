// Test-only static server. It never proxies to the normal Collect API port.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const os = require('node:os');
const root = path.resolve(__dirname, '../..');
const assets = path.join(root, 'dist/apps/collect-portal/browser');
const databaseUrl = process.env.COLLECT_PORTAL_TEST_DATABASE_URL;
let api;
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.port !== '55439' || url.pathname !== '/golink_portal_test') throw new Error('Use disposable localhost:55439/golink_portal_test only');
  api = spawn(process.execPath, [path.join(root, 'apps/collect-api/dist/main.js')], {
    cwd: os.tmpdir(), stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'test', DATABASE_URL: databaseUrl, PORT: '4402', JWT_SECRET: 'collect-portal-test-only-secret', JWT_EXPIRES_IN: '1h', REDIS_URL: process.env.COLLECT_PORTAL_TEST_REDIS_URL || 'redis://127.0.0.1:56379/12', TRANSACT_INTERNAL_API_KEY: '', TRANSACT_API_URL: 'http://127.0.0.1:1', VETX_API_URL: 'http://127.0.0.1:1', VETX_API_KEY: '' },
  });
  api.on('exit', code => { if (code) process.exit(code); });
}
const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) {
    if (!databaseUrl) { res.writeHead(503); res.end('Test API not enabled'); return; }
    const proxy = http.request({ hostname: '127.0.0.1', port: 4402, path: req.url, method: req.method, headers: req.headers }, upstream => { res.writeHead(upstream.statusCode, upstream.headers); upstream.pipe(res); });
    proxy.on('error', () => { res.writeHead(503); res.end('Test API starting'); });
    req.pipe(proxy); return;
  }
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const filename = path.resolve(assets, `.${pathname}`);
  if (!filename.startsWith(assets + path.sep) && filename !== assets) { res.writeHead(403); res.end(); return; }
  const file = fs.existsSync(filename) && fs.statSync(filename).isFile() ? filename : path.join(assets, 'index.html');
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).on('error', () => { res.statusCode = 500; res.end('Build Collect portal first'); }).pipe(res);
});
server.listen(4400, '127.0.0.1');
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => { api?.kill('SIGTERM'); server.close(); process.exit(0); });
