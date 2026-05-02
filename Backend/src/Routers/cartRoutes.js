import express from 'express';
import { addToCart, getCartItems, removeCartItem } from '../Controllers/cartController.js';

const router = express.Router();

router.get('/', getCartItems);
router.post('/', addToCart);
router.delete('/:id', removeCartItem);

export default router;
