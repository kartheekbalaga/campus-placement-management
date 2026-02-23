import express from 'express';
import { updateProfile, changePassword, updateEmail } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.put('/update-profile', updateProfile);
router.put('/change-password', changePassword);
router.put('/update-email', updateEmail);

export default router;
