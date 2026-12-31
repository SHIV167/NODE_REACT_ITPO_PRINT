import { NextResponse } from 'next/server';
import { ensureDb, pool } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { rowToEmployee, baseUrlFromRequest } from '@/lib/employee';
import { storeUploadedPhoto, deletePhoto } from '@/lib/photos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const existing = await pool.query('SELECT * FROM employees WHERE id = $1', [params.id]);
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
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

    let photoPath = existing.rows[0].photo_path;
    const photo = form.get('photograph');
    if (photo && photo.size) {
      deletePhoto(existing.rows[0].photo_path);
      photoPath = await storeUploadedPhoto(photo);
    }

    const result = await pool.query(`
      UPDATE employees SET employee_code=$1, full_name=$2, mobile=$3, designation=$4, email=$5, company=$6, photo_path=$7, is_active=$8
      WHERE id=$9
      RETURNING *
    `, [employeeCode, fullName, mobile, designation, email || null, company || null, photoPath,
      isActive === 'true' || isActive === true || isActive === '1' || isActive === 1, params.id]);

    return NextResponse.json(await rowToEmployee(result.rows[0], baseUrlFromRequest(req)));
  } catch (e) {
    return NextResponse.json(
      { error: e.message.includes('unique') ? 'Employee ID already exists' : e.message },
      { status: 409 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const existing = await pool.query('SELECT * FROM employees WHERE id = $1', [params.id]);
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    deletePhoto(existing.rows[0].photo_path);
    await pool.query('DELETE FROM employees WHERE id = $1', [params.id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
