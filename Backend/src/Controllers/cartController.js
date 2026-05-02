import CartItem from '../Models/CartItem.js';
import Medicine from '../Models/Medicine.js';

export const addToCart = async (req, res) => {
  try {
    const { medicineId } = req.body;

    if (!medicineId) {
      return res.status(400).json({
        success: false,
        message: 'Medicine id is required',
      });
    }

    const medicine = await Medicine.findById(medicineId);

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    const existingCartItem = await CartItem.findOne({ medicineId });

    if (existingCartItem) {
      existingCartItem.quantity += 1;
      await existingCartItem.save();

      return res.status(200).json({
        success: true,
        data: existingCartItem,
      });
    }

    const cartItem = await CartItem.create({
      medicineId: medicine._id,
      name: medicine.name,
      price: medicine.price,
      category: medicine.category,
      imageUrl: medicine.imageUrl,
      quantity: 1,
    });

    res.status(201).json({
      success: true,
      data: cartItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add medicine to cart',
      error: error.message,
    });
  }
};

export const getCartItems = async (req, res) => {
  try {
    const cartItems = await CartItem.find().sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: cartItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart items',
      error: error.message,
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const cartItem = await CartItem.findById(req.params.id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    await cartItem.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Cart item removed successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to remove cart item',
      error: error.message,
    });
  }
};
