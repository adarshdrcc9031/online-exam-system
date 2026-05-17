import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['mcq', 'trueFalse', 'shortAnswer'],
    required: true
  },
  questionText: {
    type: String,
    required: true,
    trim: true
  },
  options: [String],
  correctAnswer: {
    type: String,
    required: true
  },
  marks: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  duration: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  negativeMarking: { type: Number, default: 0 },
  passingPercentage: { type: Number, default: 40 },
  questions: [questionSchema],
  randomizeQuestions: {
    type: Boolean,
    default: false
  },
  isPublished: { type: Boolean, default: false },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Exam', examSchema);