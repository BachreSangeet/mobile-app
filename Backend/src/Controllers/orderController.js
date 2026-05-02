import Address from '../Models/Address.js';
import CartItem from '../Models/CartItem.js';
import Order from '../Models/Order.js';

export const createOrder = async (req, res) => {
  try {
    const { addressId, paymentMethod, notes } = req.body;

    if (!addressId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Address and payment method are required',
      });
    }

    const address = await Address.findById(addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Selected address was not found',
      });
    }

    const cartItems = await CartItem.find().sort({ updatedAt: -1 });

    if (!cartItems.length) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty',
      });
    }

    const subtotal = cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    const deliveryCharge = 0;
    const totalAmount = subtotal + deliveryCharge;

    const order = await Order.create({
      customerName: address.fullName,
      customerPhone: address.phone,
      items: cartItems.map((item) => ({
        medicineId: item.medicineId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        category: item.category,
      })),
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        landmark: address.landmark,
        addressType: address.addressType,
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending',
      subtotal,
      deliveryCharge,
      totalAmount,
      notes: notes?.trim() || '',
    });

    await CartItem.deleteMany({});

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message,
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone && !req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin authentication required to view all orders',
      });
    }

    const filter = phone ? { customerPhone: phone } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    if (!orderStatus) {
      return res.status(400).json({
        success: false,
        message: 'Order status is required',
      });
    }

    const update = { orderStatus };

    if (orderStatus === 'delivered' && req.body.paymentStatus === undefined) {
      update.paymentStatus = 'paid';
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message,
    });
  }
};
