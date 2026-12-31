import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { pool } from './db.js';

export const newToken = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += alphabet[crypto.randomInt(alphabet.length)];
  return `PP-${s}`;
};

export const baseUrlFromRequest = (req) =>
  process.env.APP_URL || `${req.nextUrl.protocol}//${req.nextUrl.host}`;

export const rowToEmployee = async (row, baseUrl) => ({
  id: row.id,
  employeeCode: row.employee_code,
  fullName: row.full_name,
  mobile: row.mobile,
  designation: row.designation,
  email: row.email,
  company: row.company,
  photoPath: row.photo_path,
  qrToken: row.qr_token,
  isActive: row.is_active,
  createdAt: row.created_at,
  qrDataUrl: await QRCode.toDataURL(`${baseUrl}/verify/${row.qr_token}`, { margin: 1, width: 220 }),
});
