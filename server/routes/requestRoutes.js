import express from 'express';
import {
  createRequest,
  getMyRequests,
  getRequestById,
  updateRequestStatus
} from '../controllers/requestController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireVerifiedNGO } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', authenticate, requireVerifiedNGO, createRequest);
router.get('/my', authenticate, getMyRequests);
router.get('/:id', authenticate, getRequestById);
router.patch('/:id/status', authenticate, updateRequestStatus);

export default router;
