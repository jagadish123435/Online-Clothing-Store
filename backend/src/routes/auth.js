import crypto from 'node:crypto';
import { readDb, writeDb } from '../db.js';
import { createToken, getAuthUser, hashPassword, sanitizeUser, verifyPassword } from '../auth.js';
import { sendJson, parseJsonBody } from '../http-utils.js';

export async function handleAuth(req, res, pathname) {
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await parseJsonBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!name || !email.includes('@') || password.length < 6) {
      return sendJson(res, 400, {
        error: 'Name, valid email, and password (minimum 6 characters) are required'
      });
    }

    const db = readDb();
    if (db.users.some((u) => u.email === email)) {
      return sendJson(res, 409, { error: 'An account with this email already exists' });
    }

    const user = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    db.users.push(user);
    writeDb(db);

    const token = createToken(user);
    return sendJson(res, 201, { user: sanitizeUser(user), token });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await parseJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email and password are required' });
    }

    const db = readDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Invalid email or password' });
    }

    const token = createToken(user);
    return sendJson(res, 200, { user: sanitizeUser(user), token });
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const claims = getAuthUser(req);
    if (!claims) {
      return sendJson(res, 401, { error: 'Authentication required' });
    }
    const db = readDb();
    const user = db.users.find((u) => u.id === claims.sub);
    if (!user) {
      return sendJson(res, 401, { error: 'User not found' });
    }
    return sendJson(res, 200, { user: sanitizeUser(user) });
  }

  return sendJson(res, 404, { error: 'Auth endpoint not found' });
}
