import { v2 as cloudinary } from 'cloudinary';

function configureCloudinary(): boolean {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL, secure: true });
    return true;
  }
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    return true;
  }
  return false;
}

export interface UploadResult {
  originalUrl: string;
  thumbnailUrl: string;
}

/**
 * Uploads a base64 image to Cloudinary and throws on failure.
 * Never returns mock URLs so broken items are never written to the database.
 */
export async function uploadGarmentPhoto(
  base64Image: string,
  fileName: string,
  userId: string
): Promise<UploadResult> {
  if (!configureCloudinary()) {
    throw new Error('Image storage is not configured. Set Cloudinary environment variables.');
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'garment';
  const response = await cloudinary.uploader.upload(base64Image, {
    folder: `muse_garments/${userId}`,
    public_id: `${Date.now()}-${safeName}`,
    overwrite: true,
    resource_type: 'image',
  });

  // Pad/fit thumbnail so the whole garment stays uncropped everywhere.
  const thumbnailUrl = cloudinary.url(response.public_id, {
    width: 600,
    height: 750,
    crop: 'pad',
    background: 'rgb:fffdf7',
    quality: 'auto',
    fetch_format: 'auto',
    secure: true,
  });

  return {
    originalUrl: response.secure_url,
    thumbnailUrl,
  };
}
