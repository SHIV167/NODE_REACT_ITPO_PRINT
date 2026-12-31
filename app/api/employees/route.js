import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { rowToEmployee, newToken, baseUrlFromRequest } from '@/lib/employee';
import { storeUploadedPhoto, deletePhoto } from '@/lib/photos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const search = req.nextUrl.searchParams.get('search') || '';
    const like = `%${search}%`;
    const result = await pool.query(`
      SELECT * FROM employees
      WHERE ($1 = '' OR full_name ILIKE $2 OR employee_code ILIKE $2 OR designation ILIKE $2
             OR mobile ILIKE $2 OR email ILIKE $2 OR company ILIKE $2 OR qr_token ILIKE $2)
      ORDER BY full_name
    `, [search, like]);
    const rows = await Promise.all(result.rows.map((r) => rowToEmployee(r, baseUrlFromRequest(req))));
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  let photoPath = null;
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const form = await req.formData();
    const get = (k) => form.get(k) ?? undefined;
    const { employeeCode, fullName, mobile, designation } = Object.fromEntries(
      ['employeeCode', 'fullName', 'mobile', 'designation'].map((k) => [k, get(k)])
    );
    const email = get('email');
    const company = get('company');
    const isActive = get('isActive');

    if (!employeeCode || !fullName || !mobile || !designation) {
      return NextResponse.json({ error: 'employeeCode, fullName, mobile and designation are required' }, { status: 400 });
    }

    const photo = form.get('photograph');
    photoPath = photo && photo.size ? await storeUploadedPhoto(photo) : null;

    const result = await pool.query(`
      INSERT INTO employees (employee_code, full_name, mobile, designation, email, company, photo_path, qr_token, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [employeeCode, fullName, mobile, designation, email || null, company || null, photoPath, newToken(),
      isActive === undefined || isActive === 'true' || isActive === true]);

    return NextResponse.json(await rowToEmployee(result.rows[0], baseUrlFromRequest(req)), { status: 201 });
  } catch (e) {
    if (photoPath) deletePhoto(photoPath);
    return NextResponse.json(
      { error: e.message.includes('unique') ? 'Employee ID already exists' : e.message },
      { status: 409 }
    );
  }
}
