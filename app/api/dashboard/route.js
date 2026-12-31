import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const employeeCount = (await pool.query('SELECT COUNT(*) AS n FROM employees')).rows[0].n;
    const verificationCount = (await pool.query('SELECT COUNT(*) AS n FROM verification_logs')).rows[0].n;
    const recent = (await pool.query(`
      SELECT l.*, e.full_name FROM verification_logs l
      LEFT JOIN employees e ON e.id = l.employee_id
      ORDER BY l.verified_at DESC LIMIT 10
    `)).rows;
    return NextResponse.json({ employeeCount, verificationCount, recent });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
