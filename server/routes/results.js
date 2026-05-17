import express from 'express';
import {
  submitExam,
  getMyResults,
  getExamResults,
  getResult,
  getAnalyticsOverview
} from '../controllers/resultController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), submitExam);
router.get('/my', authorize('student'), getMyResults);
router.get('/analytics/overview', authorize('admin', 'examiner'), getAnalyticsOverview);
router.get('/exam/:examId', authorize('admin', 'examiner'), getExamResults);
router.get('/:id', getResult);

export default router;