import express from 'express';
import {
  getExams,
  getExam,
  createExam,
  updateExam,
  deleteExam,
  attemptExam,
  bulkUploadQuestions
} from '../controllers/examController.js';
import { protect, authorize } from '../middleware/auth.js';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getExams)
  .post(authorize('admin', 'examiner'), createExam);

router
  .route('/:id')
  .get(getExam)
  .put(authorize('admin', 'examiner'), updateExam)
  .delete(authorize('admin', 'examiner'), deleteExam);

router.post(
  '/:id/bulk-upload',
  authorize('admin', 'examiner'),
  upload.single('file'),
  bulkUploadQuestions
);

router.get('/:id/attempt', authorize('student'), attemptExam);

export default router;