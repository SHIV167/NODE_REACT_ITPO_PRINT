import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { COOKIE_NAME, createSession, verifyPassword } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    await ensureDb();
    const { username, password } = await req.json().catch(() => ({}));
    const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = rows[0];
    if (!user || !verifyPassword(password || '', user.password_hash)) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }
    const token = await createSession(user.id);
    const res = NextResponse.json({
      user: { id: user.id, username: user.username, fullName: user.full_name, role: user.role },
    });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 8 * 60 * 60,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
