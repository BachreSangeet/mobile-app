import express from 'express';
import {
  createOrder,
  getOrders,
  updateOrderStatus,
} from '../Controllers/orderController.js';


const router = express.Router();

router.post('/', createOrder);
router.get('/', getOrders);
router.patch('/:id/status',  updateOrderStatus);

export default router;
