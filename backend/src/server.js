import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb } from './db.js';
import { sendJson, parseJsonBody } from './http-utils.js';
import { PROMO_CODES } from './data/seed.js';
import { handleProducts } from './routes/products.js';
import { handleAuth } from './routes/auth.js';
import { handleOrders } from './routes/orders.js';
import { handleNewsletter } from './routes/newsletter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..', '..', 'frontend');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function serveFrontendStatic(res, pathname) {
  if (!fs.existsSync(FRONTEND_DIR)) {
    return sendJson(res, 404, { error: 'Frontend directory not found' });
  }
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(FRONTEND_DIR, `.${safePath}`);
  if (!resolved.startsWith(FRONTEND_DIR)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }

  let filePath = resolved;
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(FRONTEND_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = fs.readFileSync(filePath);
  res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': data.length });
  res.end(data);
}

export async function handleRequest(req, res) {
  initDb();
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { status: 'ok', service: 'atelier-vera-api' });
    }

    if (pathname === '/api/promo/validate' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const code = String(body.code || '').trim().toUpperCase();
      const subtotal = Number(body.subtotal || 0);
      const promo = PROMO_CODES[code];
      if (!promo) {
        return sendJson(res, 404, { error: 'Promo code not recognized' });
      }
      if (subtotal < promo.minSubtotal) {
        return sendJson(res, 400, {
          error: `${promo.code} applies to orders of $${promo.minSubtotal} or more`
        });
      }
      return sendJson(res, 200, { promo });
    }

    if (pathname.startsWith('/api/products')) {
      return await handleProducts(req, res, pathname, url.searchParams);
    }

    if (pathname.startsWith('/api/auth')) {
      return await handleAuth(req, res, pathname);
    }

    if (pathname.startsWith('/api/orders')) {
      return await handleOrders(req, res, pathname, url.searchParams);
    }

    if (pathname === '/api/newsletter') {
      return await handleNewsletter(req, res);
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API endpoint not found' });
    }

    return serveFrontendStatic(res, pathname);
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { error: err.message || 'Internal server error' });
  }
}

export function createServer() {
  initDb();
  return http.createServer(handleRequest);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const PORT = Number(process.env.PORT) || 5000;
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`Atelier Vera backend running at http://localhost:${PORT}`);
  });
}
