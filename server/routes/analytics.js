import express from 'express';
import {
  getDashboardStats,
  getCertificateStats,
  getVerificationTrends,
  getTopVerifiedCertificates,
  getRecentActivity,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Base analytics route (alias to dashboard)
router.get('/', getDashboardStats);

router.get('/dashboard', getDashboardStats);
router.get('/certificates', getCertificateStats);
router.get('/verifications', getVerificationTrends);
router.get('/top-verified', getTopVerifiedCertificates);
router.get('/recent-activity', getRecentActivity);

export default router;
