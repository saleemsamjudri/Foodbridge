import express from 'express';
import { getPickupById, updatePickupStatus } from '../controllers/pickupController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:id', authenticate, getPickupById);
router.patch('/:id/status', authenticate, updatePickupStatus);

export default router;
