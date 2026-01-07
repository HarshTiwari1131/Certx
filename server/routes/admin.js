import express from 'express';
import {
  getAllUsers,
  getPendingOrganizations,
  deleteUser,
  updateUserRole,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and superadmin only
router.use(protect);
router.use(authorize('superadmin'));

router.get('/users', getAllUsers);
router.get('/pending-orgs', getPendingOrganizations);
router.delete('/user/:id', deleteUser);
router.patch('/user/:id/role', updateUserRole);

export default router;
