import express from 'express';
import { postJob } from '../controllers/companyController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/create', protect, requireRole('recruiter'), postJob);

export default router;
