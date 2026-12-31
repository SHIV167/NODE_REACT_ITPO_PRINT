import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { isCloudinaryEnabled, uploadImageBuffer, deleteCloudinaryImage } from './cloudinary.js';

// Local fallback dir (dev only — Cloudinary is used in production)
const photoDir = path.join(process.cwd(), 'public', 'uploads', 'photos');

export async function storeImage(buf, ext = '.jpg') {
  if (isCloudinaryEnabled) {
    return uploadImageBuffer(buf, { publicId: crypto.randomUUID() });
  }
  fs.mkdirSync(photoDir, { recursive: true });
  const filename = `${crypto.randomUUID()}${ext}`;
  fs.writeFileSync(path.join(photoDir, filename), buf);
  return `/uploads/photos/${filename}`;
}

export async function storeUploadedPhoto(file) {
  if (!file || typeof file.arrayBuffer !== 'function') return null;
  const ext = path.extname(file.name || '').toLowerCase() || '.jpg';
  const buf = Buffer.from(await file.arrayBuffer());
  return storeImage(buf, ext);
}

export function deletePhoto(p) {
  if (!p) return;
  if (p.startsWith('http')) {
    deleteCloudinaryImage(p);
    return;
  }
  const fullPath = path.join(process.cwd(), 'public', p.replace(/^\//, ''));
  fs.unlink(fullPath, () => {});
}

const str = (v) => (v === undefined || v === null ? '' : v.toString().trim());

export async function savePhoto(value, excelDir = null) {
  const p = str(value);
  if (!p) return null;

  // data URL / base64
  if (p.startsWith('data:image')) {
    const m = p.match(/^data:image\/(\w+);base64,(.+)$/);
    if (m) {
      const ext = m[1] === 'jpeg' ? '.jpg' : `.${m[1]}`;
      try {
        return await storeImage(Buffer.from(m[2], 'base64'), ext);
      } catch (e) {
        console.error('Photo upload failed:', e.message);
        return null;
      }
    }
    return null;
  }

  // URL
  if (p.startsWith('http://') || p.startsWith('https://')) {
    try {
      const res = await fetch(p);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        const ct = res.headers.get('content-type') || '';
        const ext = ct.includes('png') ? '.png' : ct.includes('webp') ? '.webp' : '.jpg';
        return await storeImage(buf, ext);
      }
    } catch (e) {
      console.error('Photo download failed:', e.message);
    }
    return null;
  }

  // Local file path — try as-is and relative to the Excel file's folder
  const candidates = [p];
  if (excelDir) candidates.push(path.join(excelDir, p));
  for (const c of candidates) {
    try {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        const ext = path.extname(c) || '.jpg';
        return await storeImage(fs.readFileSync(c), ext);
      }
    } catch {}
  }
  return null;
}

// Extract embedded images from xlsx buffer: returns Map<sheetRow(0-based), {buf, ext}>
export async function extractEmbeddedPhotos(buffer) {
  const map = new Map();
  try {
    const zip = await JSZip.loadAsync(buffer);
    const mediaFiles = Object.keys(zip.files).filter((n) => n.startsWith('xl/media/'));
    if (!mediaFiles.length) return map;

    const drawingFiles = Object.keys(zip.files).filter((n) => /^xl\/drawings\/drawing\d+\.xml$/.test(n));
    for (const df of drawingFiles) {
      const dir = df.replace(/\/[^/]+$/, '');
      const relsName = `${dir}/_rels/${df.split('/').pop()}.rels`;
      const relsXml = zip.files[relsName] ? await zip.files[relsName].async('string') : '';
      const relMap = {};
      for (const m of relsXml.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
        relMap[m[1]] = m[2].replace(/^\.\.\//, 'xl/');
      }
      const xml = await zip.files[df].async('string');
      const anchors = xml.split(/<xdr:twoCellAnchor[^>]*>|<xdr:oneCellAnchor[^>]*>/).slice(1);
      for (const a of anchors) {
        const rowM = a.match(/<xdr:from>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/);
        const embedM = a.match(/r:embed="([^"]+)"/);
        if (!rowM || !embedM) continue;
        const mediaPath = relMap[embedM[1]];
        if (!mediaPath || !zip.files[mediaPath]) continue;
        const buf = await zip.files[mediaPath].async('nodebuffer');
        const ext = path.extname(mediaPath) || '.jpeg';
        map.set(parseInt(rowM[1], 10), { buf, ext });
      }
    }
  } catch (e) {
    console.error('Embedded photo extraction failed:', e.message);
  }
  return map;
}
