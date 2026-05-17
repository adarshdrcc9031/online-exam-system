import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  getMe,
  getStudents,
  getExaminers,
  updateUserStatus,
  deleteUser,
  verifyEmail,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name', 'Name is required').notEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 })
  ],
  register
);

router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists()
  ],
  login
);

router.get('/me', protect, getMe);
router.get('/students', protect, authorize('admin', 'examiner'), getStudents);
router.get('/examiners', protect, authorize('admin', 'examiner'), getExaminers);
router.patch('/:id/status', protect, authorize('admin'), updateUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);
router.post('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;