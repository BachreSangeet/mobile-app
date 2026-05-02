import express from 'express';
import { createAddress, getAddresses } from '../Controllers/addressController.js';

const router = express.Router();

router.get('/', getAddresses);
router.post('/', createAddress);

export default router;
