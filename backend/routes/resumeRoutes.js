import express from 'express';
import {
  uploadResume,
  getResumes,
  downloadResume,
  deleteResume,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { uploadResumeFile } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);
router.use(requireRole('student'));

router.post('/upload', uploadResumeFile.single('file'), uploadResume);
router.get('/', getResumes);
router.get('/:id/download', downloadResume);
router.delete('/:id', deleteResume);

export default router;
