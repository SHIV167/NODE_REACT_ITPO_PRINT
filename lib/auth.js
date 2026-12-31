import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { pool } from './db.js';

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
export const COOKIE_NAME = 'pp_session';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return test.length === expected.length && crypto.timingSafeEqual(test, expected);
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await pool.query(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)',
    [token, userId, new Date(Date.now() + SESSION_TTL_MS)]
  );
  return token;
}

export async function getSessionUser(token) {
  if (!token) return null;
  const { rows } = await pool.query(
    `SELECT u.id, u.username, u.full_name, u.role
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );
  return rows[0] || null;
}

export async function destroySession(token) {
  if (token) await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
}

export async function getSessionUserFromCookies() {
  const store = await cookies();
  return getSessionUser(store.get(COOKIE_NAME)?.value);
}

export async function requireAuth() {
  const user = await getSessionUserFromCookies();
  if (!user) return null;
  const store = await cookies();
  return { user, token: store.get(COOKIE_NAME)?.value };
}
