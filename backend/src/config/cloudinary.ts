import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config({ quiet: true });

const requiredCloudinaryEnv = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
};

export const connectCloudinary = () => {
  const missingValues = Object.entries(requiredCloudinaryEnv)
    .filter(([, value]) => !value || value.startsWith('your_'))
    .map(([key]) => key);

  if (missingValues.length > 0) {
    console.warn(
      `Cloudinary is not fully configured. Missing: ${missingValues.join(', ')}`
    );
    return false;
  }

  cloudinary.config({
    cloud_name: requiredCloudinaryEnv.cloud_name,
    api_key: requiredCloudinaryEnv.api_key,
    api_secret: requiredCloudinaryEnv.api_secret,
  });
  console.log('Cloudinary Configured');
  return true;
};

connectCloudinary();

export default cloudinary;
