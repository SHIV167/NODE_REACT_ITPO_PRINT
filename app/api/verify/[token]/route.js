import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { rowToEmployee, baseUrlFromRequest } from '@/lib/employee';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    await ensureDb();
    const { token } = params;
    const result = await pool.query('SELECT * FROM employees WHERE qr_token = $1', [token]);
    const employee = result.rows[0];
    const wasValid = !!employee && employee.is_active;

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || req.headers.get('x-real-ip')
      || null;

    await pool.query(`
      INSERT INTO verification_logs (employee_id, qr_token, was_valid, ip_address)
      VALUES ($1, $2, $3, $4)
    `, [employee?.id || null, token, wasValid, ip]);

    return NextResponse.json(employee
      ? { valid: wasValid, token, employee: await rowToEmployee(employee, baseUrlFromRequest(req)) }
      : { valid: false, token, employee: null });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
