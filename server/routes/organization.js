import express from 'express';
import {
  createOrganization,
  getAllOrganizations,
  getOrganizationById,
  getOrganizationBySlug,
  updateOrganization,
  uploadLogo,
  deleteOrganization,
  approveOrganization,
  toggleOrganizationStatus,
  getOrganizationStats,
} from '../controllers/organizationController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/slug/:slug', getOrganizationBySlug);

// Protected routes
router.use(protect);

router.post('/', authorize('orgadmin', 'superadmin'), createOrganization);
router.get('/', getAllOrganizations);
router.get('/:id', getOrganizationById);
router.put('/:id', authorize('orgadmin', 'superadmin'), updateOrganization);
router.post('/:id/logo', authorize('orgadmin', 'superadmin'), upload.single('logo'), uploadLogo);
router.get('/:id/stats', getOrganizationStats);

// Superadmin only routes
router.delete('/:id', authorize('superadmin'), deleteOrganization);
router.patch('/:id/approve', authorize('superadmin'), approveOrganization);
router.patch('/:id/toggle-status', authorize('superadmin'), toggleOrganizationStatus);

export default router;
