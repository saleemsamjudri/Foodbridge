import express from 'express';
import {
  getAdminDashboard,
  getAdminUsers,
  updateAccountStatus,
  getAdminOrganizations,
  verifyOrganization,
  getAdminReports,
  updateReportStatus
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Apply auth and admin role check across all admin routes
router.use(authenticate, authorize(['admin']));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', updateAccountStatus);
router.get('/organizations', getAdminOrganizations);
router.patch('/organizations/:id/verify', verifyOrganization);
router.get('/reports', getAdminReports);
router.patch('/reports/:id', updateReportStatus);

export default router;
