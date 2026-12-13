import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  getComplaints,
  createComplaint,
  updateComplaintStatus,
  getSimilarComplaints
} from '../controllers/complaintController.js';

const router = Router();

router.get('/', requireAuth, getComplaints);
router.post('/', requireAuth, createComplaint);
router.patch('/:id/status', requireAuth, requireAdmin, updateComplaintStatus);
router.get('/:id/similar', requireAuth, getSimilarComplaints);

export default router;
