import Exam from '../models/Exam.js';
import Result from '../models/Result.js';
import csv from 'csv-parser';
import fs from 'fs';

// Get all exams
export const getExams = async (req, res) => {
  try {
    let query;

    if (req.user.role === 'admin' || req.user.role === 'examiner') {
      query = Exam.find().populate('createdBy', 'name email').sort('-createdAt');
    } else {
      query = Exam.find({ isPublished: true })
        .select('-questions.correctAnswer')
        .sort('-createdAt');
    }

    const exams = await query;

    if (req.user.role === 'student') {
      const results = await Result.find({ userId: req.user._id }).select('examId');
      const takenExamIds = results.map(r => r.examId.toString());

      const examsWithStatus = exams.map(exam => {
        const examObj = exam.toObject();
        examObj.isTaken = takenExamIds.includes(exam._id.toString());
        examObj.questionCount = exam.questions.length;
        delete examObj.questions;
        return examObj;
      });

      return res.json({
        success: true,
        data: examsWithStatus
      });
    }

    res.json({ success: true, data: exams });

  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// Get single exam
export const getExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ success: false });
    }

    if (req.user.role === 'student') {
      const examObj = exam.toObject();
      examObj.questions = examObj.questions.map(q => {
        const { correctAnswer, ...rest } = q;
        return rest;
      });

      return res.json({ success: true, data: examObj });
    }

    res.json({ success: true, data: exam });

  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// Create exam
export const createExam = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    const exam = await Exam.create(req.body);

    res.status(201).json({ success: true, data: exam });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update exam
export const updateExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });

    res.json({ success: true, data: exam });

  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// Delete exam
export const deleteExam = async (req, res) => {
  try {
    await Result.deleteMany({ examId: req.params.id });
    await Exam.findByIdAndDelete(req.params.id);

    res.json({ success: true });

  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// 🔥 IMPORTANT (ye missing tha export me)
export const attemptExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam || !exam.isPublished) {
      return res.status(400).json({ success: false });
    }

    const existing = await Result.findOne({
      userId: req.user._id,
      examId: req.params.id
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Already attempted'
      });
    }

    const examObj = exam.toObject();
    let questions = examObj.questions.map(q => {
      const { correctAnswer, ...rest } = q;
      return rest;
    });

    // Randomize questions if enabled
    if (exam.randomizeQuestions) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    res.json({
      success: true,
      data: {
        ...examObj,
        questions
      }
    });

  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// Bulk upload questions
export const bulkUploadQuestions = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const examId = req.params.id;
    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const questions = [];
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => {
        // Expected CSV format: type,questionText,options,correctAnswer,marks,category
        // options should be comma-separated in CSV
        const question = {
          type: data.type || 'mcq',
          questionText: data.questionText,
          options: data.options ? data.options.split('|') : [],
          correctAnswer: data.correctAnswer,
          marks: Number(data.marks) || 1,
          category: data.category || 'General'
        };
        questions.push(question);
      })
      .on('end', async () => {
        exam.questions.push(...questions);
        
        // Update total marks
        exam.totalMarks = exam.questions.reduce((sum, q) => sum + q.marks, 0);
        
        await exam.save();
        
        // Delete temp file
        fs.unlinkSync(req.file.path);
        
        res.json({ 
          success: true, 
          message: `${questions.length} questions uploaded successfully`,
          data: exam
        });
      });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
};