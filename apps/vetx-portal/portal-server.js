const express = require('express');
const compression = require('compression');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback, linklocal, uniquelocal');

// Strict CSP: the build has no inline scripts (critical-CSS inlining is off,
// since its onload handler would need 'unsafe-inline'). Inline styles stay
// allowed for Angular's style bindings. Camera is allowed for the hosted
// verification flow's selfie step.
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=()');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});
const PORT = process.env.PORTAL_PORT || 4203;
const API_TARGET = process.env.API_TARGET || 'http://localhost:4003';
const DIST = path.join(__dirname, '../../dist/apps/vetx-portal/browser');

app.use(compression());
app.use(createProxyMiddleware({ pathFilter: '/api', target: API_TARGET, changeOrigin: true, xfwd: true }));

// index.html: no-cache so browsers always fetch the latest (prevents stale chunk refs after deploy)
// Hashed assets: cache 1 year — content hash guarantees freshness
app.use(express.static(DIST, {
  setHeaders(res, filePath) {
    const name = path.basename(filePath);
    if (name === 'index.html') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    } else if (/-[A-Z0-9]{8}\.(js|css)$/i.test(name)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  },
}));

// SPA fallback — always serve index.html with no-cache so browsers always get the latest
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`vetx-portal serving on http://localhost:${PORT}`);
  console.log(`API proxied to ${API_TARGET}`);
});
