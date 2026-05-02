import Medicine from '../Models/Medicine.js';
import {
  cloudinary,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from '../Config/cloudinary.js';

export const createMedicine = async (req, res) => {
  let uploadedImage;

  try {
    const { name, price, category } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, price and category are required',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Medicine image is required',
      });
    }

    const numericPrice = Number(price);

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid non-negative number',
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(500).json({
        success: false,
        message:
          'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to the backend environment.',
      });
    }

    uploadedImage = await uploadImageBuffer(req.file.buffer, {
      folder: 'medicine-images',
      resource_type: 'image',
    });

    const medicine = await Medicine.create({
      name: name.trim(),
      price: numericPrice,
      category: category.trim(),
      imageUrl: uploadedImage.secure_url,
      imagePublicId: uploadedImage.public_id,
    });

    res.status(201).json({
      success: true,
      data: medicine,
    });
  } catch (error) {
    if (uploadedImage?.public_id) {
      await cloudinary.uploader
        .destroy(uploadedImage.public_id)
        .catch((destroyError) => {
          console.error('Failed to rollback Cloudinary image:', destroyError.message);
        });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create medicine',
      error: error.message,
    });
  }
};

export const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: medicines,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch medicines',
      error: error.message,
    });
  }
};

export const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    if (medicine.imagePublicId) {
      await cloudinary.uploader.destroy(medicine.imagePublicId);
    }

    await medicine.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Medicine deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete medicine',
      error: error.message,
    });
  }
};
