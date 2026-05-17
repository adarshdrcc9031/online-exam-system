import Result from '../models/Result.js';
import Exam from '../models/Exam.js';
import User from '../models/User.js';

// Submit exam
export const submitExam = async (req, res) => {
  try {
    const { examId, answers, timeTaken, tabSwitchCount } = req.body;

    const existing = await Result.findOne({ userId: req.user._id, examId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this exam'
      });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    let score = 0;

    const processedAnswers = exam.questions.map(question => {
      const studentAnswer = answers.find(
        a => a.questionId === (question._id ? question._id.toString() : '')
      );

      const selectedAnswer = studentAnswer ? studentAnswer.selectedAnswer : '';
      let isCorrect = false;
      let questionMarks = 0;

      if (selectedAnswer) {
        if (
          selectedAnswer.toLowerCase().trim() ===
          (question.correctAnswer || '').toLowerCase().trim()
        ) {
          isCorrect = true;
          questionMarks = question.marks || 0;
        } else {
          questionMarks = -(exam.negativeMarking || 0);
        }
      }

      score += questionMarks;

      return {
        questionId: question._id,
        selectedAnswer,
        isCorrect,
        marks: questionMarks
      };
    });

    score = Math.max(0, score);

    const percentage =
      exam.totalMarks > 0
        ? Math.round((score / exam.totalMarks) * 100)
        : 0;

    const passed = percentage >= (exam.passingPercentage || 40);

    // AI Performance Analysis (Category-wise)
    const categoryPerformance = {};
    const categoryTotals = {};

    exam.questions.forEach(q => {
      const cat = q.category || 'General';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + (q.marks || 0);
    });

    processedAnswers.forEach((ans, index) => {
      const q = exam.questions[index];
      if (!q) return;
      const cat = q.category || 'General';
      categoryPerformance[cat] = (categoryPerformance[cat] || 0) + (ans.isCorrect ? (q.marks || 0) : 0);
    });

    // Convert to percentages and generate suggestions
    const finalCategoryPerformance = {};
    const suggestions = [];

    Object.keys(categoryTotals).forEach(cat => {
      const total = categoryTotals[cat] || 1;
      const p = Math.round((categoryPerformance[cat] || 0) / total * 100);
      finalCategoryPerformance[cat] = p;
      if (p < 50) {
        suggestions.push(`Focus more on ${cat}. Your score is below 50%.`);
      } else if (p < 75) {
        suggestions.push(`Improve ${cat} to reach excellence.`);
      }
    });

    if (suggestions.length === 0) {
      suggestions.push("Excellent work! Keep it up.");
    }

    const result = await Result.create({
      userId: req.user._id,
      examId,
      answers: processedAnswers,
      score,
      totalMarks: exam.totalMarks,
      percentage,
      passed,
      timeTaken: timeTaken || 0,
      tabSwitchCount: tabSwitchCount || 0,
      analytics: {
        categoryPerformance: finalCategoryPerformance,
        suggestions
      }
    });

    res.status(201).json({
      success: true,
      data: {
        _id: result._id,
        score,
        totalMarks: exam.totalMarks,
        percentage,
        passed,
        timeTaken: result.timeTaken
      }
    });

  } catch (err) {
    console.error(err);

    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this exam'
      });
    }

    res.status(500).json({ success: false, message: err.message });
  }
};

// Get my results
export const getMyResults = async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user._id })
      .populate('examId', 'title description duration totalMarks passingPercentage')
      .sort('-submittedAt');

    res.json({
      success: true,
      count: results.length,
      data: results
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get exam results (admin)
export const getExamResults = async (req, res) => {
  try {
    const results = await Result.find({ examId: req.params.examId })
      .populate('userId', 'name email')
      .sort('-submittedAt');

    res.json({
      success: true,
      count: results.length,
      data: results
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get single result
export const getResult = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('examId', 'title');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'examiner' &&
      result.userId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const allResults = await Result.find({ examId: result.examId._id }).sort('-score');
    const rank = allResults.findIndex(r => r._id.toString() === result._id.toString()) + 1;

    const resultObj = result.toObject();
    resultObj.rank = rank;
    resultObj.totalParticipants = allResults.length;

    res.json({ success: true, data: resultObj });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Analytics overview
export const getAnalyticsOverview = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalExams = await Exam.countDocuments();
    const publishedExams = await Exam.countDocuments({ isPublished: true });
    const totalResults = await Result.countDocuments();

    // Growth Calculation (comparing last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newStudents = await User.countDocuments({ role: 'student', createdAt: { $gte: thirtyDaysAgo } });
    const newExams = await Exam.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const newResults = await Result.countDocuments({ submittedAt: { $gte: thirtyDaysAgo } });

    const studentGrowth = totalStudents > 0 ? Math.round((newStudents / totalStudents) * 100) : 0;
    const examGrowth = totalExams > 0 ? Math.round((newExams / totalExams) * 100) : 0;
    const resultsGrowth = totalResults > 0 ? Math.round((newResults / totalResults) * 100) : 0;

    // Calculate pass rate
    const passedResults = await Result.countDocuments({ passed: true });
    const passRate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;

    // Get recent results
    const recentResults = await Result.find()
      .populate('userId', 'name email')
      .populate('examId', 'title')
      .sort('-submittedAt')
      .limit(5);

    // Get exam-wise stats
    const results = await Result.find().populate('examId', 'title');
    const examStatsMap = {};

    results.forEach(result => {
      if (!result.examId || !result.examId.title) return;
      const examId = result.examId._id.toString();
      if (!examStatsMap[examId]) {
        examStatsMap[examId] = {
          examTitle: result.examId.title,
          totalScores: 0,
          attempts: 0
        };
      }
      examStatsMap[examId].totalScores += (result.percentage || 0);
      examStatsMap[examId].attempts += 1;
    });

    const examStats = Object.values(examStatsMap).map(stat => ({
      examTitle: stat.examTitle,
      avgScore: stat.attempts > 0 ? Math.round(stat.totalScores / stat.attempts) : 0
    }));

    res.json({
      success: true,
      data: {
        totalStudents,
        totalExams,
        publishedExams,
        totalResults,
        passRate,
        recentResults,
        examStats,
        growth: {
          students: studentGrowth,
          exams: examGrowth,
          results: resultsGrowth
        }
      }
    });

  } catch (err) {
    console.error('Analytics Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};