import express from 'express';
import {
  getStats,
  getStudents,
  getStudentById,
  deleteStudent,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/stats', getStats);
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.delete('/students/:id', deleteStudent);

export default router;
