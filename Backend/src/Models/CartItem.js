import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: [true, 'Medicine id is required'],
    },
    name: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Medicine price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Medicine category is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Medicine image URL is required'],
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
  },
  {
    timestamps: true,
  }
);

const CartItem = mongoose.model('CartItem', cartItemSchema);

export default CartItem;
