import express from 'express';
import {
  applyToJob,
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All application routes require auth
router.use(protect);

// Student: apply to a job
router.post('/', requireRole('student'), applyToJob);

// List applications (student: own; recruiter/admin: all or filter by companyId)
// Query: ?companyId=..., ?status=Applied|Shortlisted|...
router.get('/', getApplications);

// Get single application
router.get('/:id', getApplicationById);

// Update application status (recruiter who owns the job or admin)
router.patch('/:id', requireRole('recruiter', 'admin'), updateApplicationStatus);

// Delete application (recruiter, admin, or student who applied)
router.delete('/:id', deleteApplication);

export default router;
