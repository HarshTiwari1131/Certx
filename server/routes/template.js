import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
} from '../controllers/templateController.js';

const router = express.Router();

// All routes require authentication and orgadmin role
router.use(protect);
router.use(authorize('orgadmin', 'superadmin'));

router.route('/')
  .get(getTemplates)
  .post(createTemplate);

router.route('/:id')
  .get(getTemplate)
  .put(updateTemplate)
  .delete(deleteTemplate);

export default router;
