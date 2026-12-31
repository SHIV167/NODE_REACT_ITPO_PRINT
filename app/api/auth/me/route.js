import { NextResponse } from 'next/server';
import { ensureDb } from '@/lib/db';
import { getSessionUserFromCookies } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDb();
    const user = await getSessionUserFromCookies();
    return NextResponse.json({ user: user || null });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
