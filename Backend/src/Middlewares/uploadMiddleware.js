import multer from 'multer';
import {
  FileValidationError,
  MAX_IMAGE_SIZE,
  upload,
} from '../Config/cloudinary.js';

export const uploadMedicineImage = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({
          success: false,
          message: `Image size must be ${MAX_IMAGE_SIZE / (1024 * 1024)}MB or less`,
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: 'Invalid image upload request',
        error: error.message,
      });
      return;
    }

    if (error instanceof FileValidationError || error.code === 'INVALID_FILE_TYPE') {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to process image upload',
      error: error.message,
    });
  });
};
