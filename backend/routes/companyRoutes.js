import express from 'express';
import {
  postJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getJobApplications,
} from '../controllers/companyController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All company routes require auth
router.use(protect);

// Recruiter: post new job
router.post('/', requireRole('recruiter'), postJob);

// List jobs (all roles). Query: ?status=Active|Closed, ?my=true (recruiter's jobs only)
router.get('/', getJobs);

// Get single job
router.get('/:id', getJobById);

// Update job (only recruiter who created can update)
router.patch('/:id', requireRole('recruiter'), updateJob);

// Delete job (only recruiter who created can delete)
router.delete('/:id', requireRole('recruiter'), deleteJob);

// List applications for a job (recruiter who created or admin)
router.get('/:id/applications', requireRole('recruiter', 'admin'), getJobApplications);

export default router;
