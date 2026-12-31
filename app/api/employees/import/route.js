import { NextResponse } from 'next/server';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as xlsx from 'xlsx';
import { ensureDb, pool } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { newToken } from '@/lib/employee';
import { storeImage, savePhoto, extractEmbeddedPhotos } from '@/lib/photos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const norm = (s) => (s || '').toString().toUpperCase().replace(/[^A-Z0-9]/g, '');

const pick = (row, keys) => {
  const normKeys = keys.map(norm);
  for (const [k, v] of Object.entries(row)) {
    if (normKeys.includes(norm(k)) && v !== undefined && v !== null && v !== '') return v;
  }
  return null;
};

const str = (v) => (v === undefined || v === null ? '' : v.toString().trim());

export async function POST(req) {
  let excelDir = null;
  try {
    await ensureDb();
    if (!(await requireAuth())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    // Persist to a temp dir so relative photo paths in the sheet can resolve
    excelDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-import-'));
    const filePath = path.join(excelDir, 'import.xlsx');
    fs.writeFileSync(filePath, buf);

    const workbook = xlsx.read(buf);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });

    const sample = rows[0] || {};
    const headers = Object.keys(sample);
    const findCol = (...aliases) => headers.find((h) => aliases.map(norm).includes(norm(h))) || null;

    const colName = findCol('NAME', 'PERSON NAME', 'EMPLOYEE NAME', 'FULL NAME', 'EMP NAME');
    const colMobile = findCol('MOBILE NUMBER', 'MOBILE', 'PHONE', 'PHONE NUMBER', 'MOBILENUMBER');
    const colPhoto = findCol('PHOTO', 'PASSPORT PHOTO', 'IMAGE', 'PASS PHOTO', 'PHOTOGRAPH');
    const colDesig = findCol('DESIGNATION', 'DESIG', 'ROLE', 'POST');
    const colEmail = findCol('EMAIL', 'E-MAIL', 'MAIL');
    const colCompany = findCol('COMPANY NAME', 'COMPANY', 'ORGANIZATION', 'ORG');
    const colCode = findCol('EMPLOYEE ID', 'EMP ID', 'EMPLOYEE CODE', 'ID');
    const colCountry = findCol('COUNTRY CODE', 'COUNTRYCODE', 'DIAL CODE');

    const embeddedPhotos = await extractEmbeddedPhotos(buf);

    const inserted = [];
    const errors = [];

    for (const [idx, row] of rows.entries()) {
      try {
        const name = str(pick(row, [colName].filter(Boolean)));
        const mobileParts = [pick(row, [colCountry].filter(Boolean)), pick(row, [colMobile].filter(Boolean))]
          .map((v) => str(v)).filter(Boolean);
        const mobile = mobileParts.join('');
        const designation = str(pick(row, [colDesig].filter(Boolean))) || 'Staff';
        const email = str(pick(row, [colEmail].filter(Boolean))) || null;
        const company = str(pick(row, [colCompany].filter(Boolean))) || null;
        const employeeCode = str(pick(row, [colCode].filter(Boolean))) ||
          `${name.replace(/\s+/g, '').toUpperCase().slice(0, 6)}${Math.floor(Math.random() * 9000) + 1000}`;
        const photoVal = pick(row, [colPhoto].filter(Boolean));

        if (!name || !mobile) {
          errors.push({ row: idx + 1, reason: 'Missing name or mobile' });
          continue;
        }

        // Embedded image anchored to this row takes priority (header is sheet row 0, data starts row 1)
        let photoPath = null;
        const emb = embeddedPhotos.get(idx + 1);
        if (emb) {
          photoPath = await storeImage(emb.buf, emb.ext);
        } else {
          photoPath = await savePhoto(photoVal, excelDir);
        }

        await pool.query(`
          INSERT INTO employees (employee_code, full_name, mobile, designation, email, company, photo_path, qr_token, is_active)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
        `, [employeeCode, name, mobile, designation, email, company, photoPath, newToken()]);

        inserted.push({ row: idx + 1, name, employeeCode, photoSaved: !!photoPath });
      } catch (e) {
        errors.push({ row: idx + 1, reason: e.message });
      }
    }

    return NextResponse.json({
      inserted, errors, total: rows.length, savedFile: 'import.xlsx',
      columns: { colName, colMobile, colPhoto, colDesig, colEmail, colCompany, colCode, colCountry },
      photosSaved: inserted.filter((i) => i.photoSaved).length,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  } finally {
    if (excelDir) fs.rmSync(excelDir, { recursive: true, force: true });
  }
}
