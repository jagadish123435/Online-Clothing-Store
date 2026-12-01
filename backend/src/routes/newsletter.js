import { readDb, writeDb } from '../db.js';
import { sendJson, parseJsonBody } from '../http-utils.js';

export async function handleNewsletter(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  const body = await parseJsonBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return sendJson(res, 400, { error: 'Please provide a valid email address' });
  }
  const db = readDb();
  if (!db.newsletter.some((entry) => entry.email === email)) {
    db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
    writeDb(db);
  }
  return sendJson(res, 200, {
    subscribed: true,
    promoCode: 'WELCOME10',
    message: 'Welcome to Atelier Vera. Enjoy 10% off with code WELCOME10.'
  });
}
