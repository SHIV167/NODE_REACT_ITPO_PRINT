import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { deletePhoto } from '@/lib/photos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const { ids } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'ids array required' }, { status: 400 });
    }
    const photos = await pool.query(
      'SELECT photo_path FROM employees WHERE id = ANY($1::int[])', [ids]
    );
    photos.rows.forEach((r) => deletePhoto(r.photo_path));
    const result = await pool.query(
      'DELETE FROM employees WHERE id = ANY($1::int[])', [ids]
    );
    return NextResponse.json({ deleted: result.rowCount });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
