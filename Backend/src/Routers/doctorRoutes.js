import express from 'express';
import {
  createDoctor,
  getDoctors,
  updateDoctorStatus,
} from '../Controllers/doctorController.js';


const router = express.Router();

router.get('/', getDoctors);
router.post('/', createDoctor);
router.patch('/:id/status', updateDoctorStatus);

export default router;
