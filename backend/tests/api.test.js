import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { handleRequest } from '../src/server.js';

let tempDbPath;

test.before(() => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atelier-vera-test-'));
  tempDbPath = path.join(tmpDir, 'db.json');
  process.env.DB_PATH = tempDbPath;
});

test.after(() => {
  if (tempDbPath && fs.existsSync(path.dirname(tempDbPath))) {
    fs.rmSync(path.dirname(tempDbPath), { recursive: true, force: true });
  }
});

async function invoke(method, urlPath, { body, headers = {} } = {}) {
  const req = new PassThrough();
  req.method = method;
  req.url = urlPath;
  req.headers = { host: 'localhost:5000', ...headers };

  const resHeaders = {};
  let statusCode = 200;
  const chunks = [];

  const res = {
    setHeader(k, v) {
      resHeaders[k.toLowerCase()] = v;
    },
    writeHead(code, hdrs = {}) {
      statusCode = code;
      Object.entries(hdrs).forEach(([k, v]) => {
        resHeaders[k.toLowerCase()] = v;
      });
    },
    end(chunk) {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  };

  const pending = handleRequest(req, res);
  if (body !== undefined) {
    req.end(typeof body === 'string' ? body : JSON.stringify(body));
  } else {
    req.end();
  }
  await pending;

  const text = Buffer.concat(chunks).toString('utf8');
  const isJson = (resHeaders['content-type'] || '').includes('application/json');
  return {
    status: statusCode,
    headers: resHeaders,
    text,
    json: isJson && text ? JSON.parse(text) : null
  };
}

test('GET /api/health returns ok and serves frontend index.html', async () => {
  const health = await invoke('GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.status, 'ok');

  const home = await invoke('GET', '/');
  assert.equal(home.status, 200);
  assert.match(home.text, /ATELIER VERA/);
});

test('GET /api/products filters by category and search', async () => {
  const all = await invoke('GET', '/api/products');
  assert.equal(all.status, 200);
  assert.ok(all.json.products.length >= 10);

  const outerwear = await invoke('GET', '/api/products?category=Outerwear');
  assert.equal(outerwear.status, 200);
  assert.ok(outerwear.json.products.length > 0);
  assert.ok(outerwear.json.products.every((p) => p.category === 'Outerwear'));

  const search = await invoke('GET', '/api/products?search=merino');
  assert.equal(search.status, 200);
  assert.equal(search.json.products.length, 1);
  assert.equal(search.json.products[0].slug, 'merino-ribbed-crewneck');
});

test('Auth register, login, promo validation, and order flow decrements stock', async () => {
  const reg = await invoke('POST', '/api/auth/register', {
    body: { name: 'Clara Vance', email: 'clara@example.com', password: 'password123' }
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.json.token);

  const me = await invoke('GET', '/api/auth/me', {
    headers: { authorization: `Bearer ${reg.json.token}` }
  });
  assert.equal(me.status, 200);
  assert.equal(me.json.user.email, 'clara@example.com');

  const promo = await invoke('POST', '/api/promo/validate', {
    body: { code: 'WELCOME10', subtotal: 188 }
  });
  assert.equal(promo.status, 200);
  assert.equal(promo.json.promo.value, 10);

  const before = await invoke('GET', '/api/products/prod-hoodie-03');
  const initialStockM = before.json.product.stockBySize.M;

  const order = await invoke('POST', '/api/orders', {
    headers: { authorization: `Bearer ${reg.json.token}` },
    body: {
      items: [{ productId: 'prod-hoodie-03', size: 'M', color: 'Washed Slate', quantity: 2 }],
      shipping: {
        fullName: 'Clara Vance',
        email: 'clara@example.com',
        address: '412 Mercer St',
        city: 'New York',
        postalCode: '10013',
        country: 'United States'
      },
      promoCode: 'WELCOME10'
    }
  });
  assert.equal(order.status, 201);
  assert.match(order.json.order.orderNumber, /^AV-\d{6}$/);
  assert.equal(order.json.order.pricing.discount, 18.8);

  const after = await invoke('GET', '/api/products/prod-hoodie-03');
  assert.equal(after.json.product.stockBySize.M, initialStockM - 2);

  const orders = await invoke('GET', '/api/orders', {
    headers: { authorization: `Bearer ${reg.json.token}` }
  });
  assert.equal(orders.status, 200);
  assert.equal(orders.json.orders.length, 1);
});
