import express from 'express';
import {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  getMyDonations,
  getImpactStats
} from '../controllers/donationController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { uploadDonationImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/impact-stats', getImpactStats);
router.get('/my', authenticate, authorize(['donor']), getMyDonations);
router.get('/', optionalAuth, getDonations);
router.get('/:id', optionalAuth, getDonationById);

router.post(
  '/',
  authenticate,
  authorize(['donor']),
  uploadDonationImage.single('image'),
  createDonation
);

router.put(
  '/:id',
  authenticate,
  authorize(['donor', 'admin']),
  uploadDonationImage.single('image'),
  updateDonation
);

router.delete('/:id', authenticate, authorize(['donor', 'admin']), deleteDonation);

export default router;
