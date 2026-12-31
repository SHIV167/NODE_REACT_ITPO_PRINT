import { v2 as cloudinary } from 'cloudinary';

const hasKeys = !!(
  process.env.CLOUDINARY_ENABLED === 'true' &&
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);
const hasUrl = !!process.env.CLOUDINARY_URL;

export const isCloudinaryEnabled = hasKeys || hasUrl;

if (isCloudinaryEnabled) {
  cloudinary.config({
    cloudinary_url: process.env.CLOUDINARY_URL || undefined,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadImageBuffer(buffer, { folder = 'itpo-pass/photos', publicId } = {}) {
  if (!isCloudinaryEnabled) return null;
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder, public_id: publicId, resource_type: 'image', overwrite: false },
        (err, result) => (err ? reject(err) : resolve(result.secure_url))
      )
      .end(buffer);
  });
}

export async function deleteCloudinaryImage(url) {
  if (!isCloudinaryEnabled || !url || typeof url !== 'string' || !url.includes('res.cloudinary.com')) return;
  try {
    const pathPart = new URL(url).pathname.split('/upload/')[1];
    if (!pathPart) return;
    const publicId = pathPart
      .replace(/^v\d+\//, '')
      .replace(/\.[a-zA-Z0-9]+$/, '');
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (e) {
    console.error('Cloudinary delete failed:', e.message);
  }
}
