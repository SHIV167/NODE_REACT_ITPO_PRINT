import pg from 'pg';

const { Pool } = pg;

// Strip sslmode/uselibpqcompat from the URL — pg-connection-string maps them to
// verify-full semantics, which breaks against self-signed DB certs.
// SSL behavior is controlled by the `ssl` option below instead.
let connectionString = process.env.DATABASE_URL;
let isLocalDb = false;
if (connectionString) {
  try {
    const dbUrl = new URL(connectionString);
    isLocalDb = ['localhost', '127.0.0.1', '::1'].includes(dbUrl.hostname);
    dbUrl.searchParams.delete('sslmode');
    dbUrl.searchParams.delete('uselibpqcompat');
    connectionString = dbUrl.toString();
  } catch { /* keep original string */ }
}

// Remote databases (Render Postgres, Aiven, etc.) require SSL; local dev
// databases typically don't support it. Decide by host when DATABASE_URL is
// set, otherwise fall back to the environment.
const useSsl = connectionString ? !isLocalDb : process.env.NODE_ENV === 'production';

// Reuse a single pool across serverless invocations
const globalForPg = globalThis;
const pool = globalForPg.__pgPool || new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});
if (process.env.NODE_ENV !== 'production') globalForPg.__pgPool = pool;

let initPromise = null;

const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employees (
      id SERIAL PRIMARY KEY,
      employee_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      designation TEXT NOT NULL,
      email TEXT,
      company TEXT,
      photo_path TEXT,
      qr_token TEXT NOT NULL UNIQUE,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS verification_logs (
      id SERIAL PRIMARY KEY,
      employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
      qr_token TEXT NOT NULL,
      was_valid BOOLEAN NOT NULL,
      ip_address TEXT,
      verified_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_employees_employee_code ON employees(employee_code);
    CREATE INDEX IF NOT EXISTS idx_employees_qr_token ON employees(qr_token);
    CREATE INDEX IF NOT EXISTS idx_verification_logs_qr_token ON verification_logs(qr_token);
    CREATE INDEX IF NOT EXISTS idx_verification_logs_verified_at ON verification_logs(verified_at DESC);

    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await pool.query('SELECT COUNT(*) AS n FROM users');
  if (parseInt(rows[0].n, 10) === 0) {
    const crypto = await import('node:crypto');
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync('admin123', salt, 64).toString('hex');
    await pool.query(
      'INSERT INTO users (username, password_hash, full_name, role) VALUES ($1, $2, $3, $4)',
      ['admin', `${salt}:${hash}`, 'Administrator', 'admin']
    );
    console.log('Default admin user created (admin / admin123)');
  }
};

// Ensures tables exist; safe to call on every request (runs once per instance)
export function ensureDb() {
  if (!initPromise) {
    initPromise = initDb().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export { pool };
