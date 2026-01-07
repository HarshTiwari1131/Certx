import express from 'express';
import {
  issueCertificate,
  issueBulkCertificates,
  getAllCertificates,
  getCertificateById,
  updateCertificate,
  deleteCertificate,
  revokeCertificate,
  reissueCertificate,
  getCertificatesByOrganization,
} from '../controllers/certificateController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/issue', issueCertificate);
router.post('/issue-bulk', authorize('orgadmin'), upload.single('csvFile'), issueBulkCertificates);
router.get('/', getAllCertificates);
router.get('/organization', authorize('orgadmin'), getCertificatesByOrganization);
router.get('/:id', getCertificateById);
router.put('/:id', updateCertificate);
router.delete('/:id', deleteCertificate);
router.patch('/:id/revoke', authorize('orgadmin'), revokeCertificate);
router.patch('/:id/reissue', authorize('orgadmin'), reissueCertificate);

export default router;
