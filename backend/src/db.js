import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_PRODUCTS } from './data/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function getDbPath() {
  return process.env.DB_PATH || path.join(__dirname, '..', 'data', 'db.json');
}

export function initDb() {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    const initial = {
      products: structuredClone(INITIAL_PRODUCTS),
      users: [],
      orders: [],
      newsletter: []
    };
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export function readDb() {
  initDb();
  const raw = fs.readFileSync(getDbPath(), 'utf8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${dbPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, dbPath);
}
