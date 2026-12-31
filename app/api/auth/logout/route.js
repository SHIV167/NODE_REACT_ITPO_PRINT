import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ensureDb } from '@/lib/db';
import { COOKIE_NAME, destroySession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await ensureDb();
    const store = await cookies();
    await destroySession(store.get(COOKIE_NAME)?.value);
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(COOKIE_NAME);
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
