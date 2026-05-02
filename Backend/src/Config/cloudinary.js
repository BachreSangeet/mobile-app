import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

class FileValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'FileValidationError';
    this.code = 'INVALID_FILE_TYPE';
  }
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE,
  },
  fileFilter(req, file, cb) {
    if (!file.mimetype?.startsWith('image/')) {
      cb(new FileValidationError('Only image files are allowed'));
      return;
    }

    cb(null, true);
  },
});

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const uploadImageBuffer = (fileBuffer, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(result);
    });

    stream.end(fileBuffer);
  });

export {
  FileValidationError,
  MAX_IMAGE_SIZE,
  cloudinary,
  isCloudinaryConfigured,
  upload,
  uploadImageBuffer,
};
