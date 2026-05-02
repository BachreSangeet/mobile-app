import express from 'express';
import {
  createMedicine,
  deleteMedicine,
  getMedicines,
} from '../Controllers/medicineController.js';
import { uploadMedicineImage } from '../Middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/', getMedicines);
router.post('/', uploadMedicineImage, createMedicine);
router.delete('/:id', deleteMedicine);

export default router;
