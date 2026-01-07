import express from 'express';
import {
  verifyById,
  verifyByQR,
  verifyByImage,
  getVerificationStats,
} from '../controllers/verificationController.js';

const router = express.Router();

// All routes are public
router.post('/by-id', verifyById);
router.post('/by-qr', verifyByQR);
router.post('/by-image', verifyByImage);
router.get('/stats/:certificateId', getVerificationStats);

export default router;
