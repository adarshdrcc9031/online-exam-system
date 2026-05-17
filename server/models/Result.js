import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: mongoose.Schema.Types.ObjectId,
  selectedAnswer: String,
  isCorrect: Boolean,
  marks: Number
});

const resultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  answers: [answerSchema],
  score: { type: Number, default: 0 },
  totalMarks: Number,
  percentage: Number,
  passed: Boolean,
  timeTaken: Number,
  tabSwitchCount: Number,
  analytics: {
    categoryPerformance: Map,
    suggestions: [String]
  },
  submittedAt: { type: Date, default: Date.now }
});

// Prevent duplicate submissions
resultSchema.index({ userId: 1, examId: 1 }, { unique: true });

export default mongoose.model('Result', resultSchema);