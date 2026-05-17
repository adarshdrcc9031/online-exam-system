import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiPlus, HiTrash, HiSave } from 'react-icons/hi';
import examService from '../../services/examService';
import toast from 'react-hot-toast';

const CreateExam = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    duration: 60,
    passingPercentage: 40,
    negativeMarking: 0,
    isPublished: false,
    randomizeQuestions: false,
    questions: []
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    type: 'mcq',
    questionText: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    marks: 1,
    category: 'General'
  });

  const [bulkFile, setBulkFile] = useState(null);
  const [uploadingBulk, setUploadingBulk] = useState(false);

  const handleExamChange = (e) => {
    const { name, value, type, checked } = e.target;
    setExamData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              (name === 'duration' || name === 'passingPercentage' || name === 'negativeMarking') ? Number(value) : value
    }));
  };

  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'type' && value === 'trueFalse') {
      setCurrentQuestion(prev => ({
        ...prev,
        [name]: value,
        options: ['True', 'False'],
        correctAnswer: 'True'
      }));
    } else if (name === 'type' && value === 'mcq') {
      setCurrentQuestion(prev => ({
        ...prev,
        [name]: value,
        options: ['', '', '', ''],
        correctAnswer: ''
      }));
    } else {
      setCurrentQuestion(prev => ({
        ...prev,
        [name]: name === 'marks' ? Number(value) : value
      }));
    }
  };

  const handleOptionChange = (index, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  };

  const addQuestion = () => {
    if (!currentQuestion.questionText.trim()) {
      toast.error('Please enter question text');
      return;
    }

    if (currentQuestion.type === 'mcq' && currentQuestion.options.some(opt => !opt.trim())) {
      toast.error('Please fill all options');
      return;
    }

    if (!String(currentQuestion.correctAnswer).trim()) {
      toast.error('Please enter the correct answer');
      return;
    }

    setExamData(prev => ({
      ...prev,
      questions: [...prev.questions, { 
        ...currentQuestion, 
        marks: Number(currentQuestion.marks) || 1 
      }]
    }));

    // Reset current question
    setCurrentQuestion({
      type: 'mcq',
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      marks: 1,
      category: 'General'
    });

    toast.success('Question added');
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) {
      toast.error('Please select a CSV file');
      return;
    }

    setUploadingBulk(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const rows = text.split('\n');
        const questions = [];

        // Skip header row if it exists (assuming the user follows the format)
        const startIndex = rows[0].toLowerCase().includes('questiontext') ? 1 : 0;

        for (let i = startIndex; i < rows.length; i++) {
          const row = rows[i].trim();
          if (!row) continue;

          // Robust CSV split that handles quotes
          const matches = row.match(/"[^"]*"|[^,]+/g) || [];
          const cols = matches.map(m => m.replace(/^"|"$/g, '').trim());

          if (cols.length < 5) continue;

          const [type, questionText, optionsStr, correctAnswer, marks, category] = cols;
        
          const newQuestion = {
            type: type || 'mcq',
            questionText: questionText || '',
            options: optionsStr ? optionsStr.split('|').map(o => o.trim()) : [],
            correctAnswer: correctAnswer || '',
            marks: Number(marks) || 1,
            category: category || 'General'
          };
          questions.push(newQuestion);
        }

        if (questions.length === 0) {
          toast.error('No valid questions found in CSV');
        } else {
          setExamData(prev => ({
            ...prev,
            questions: [...prev.questions, ...questions]
          }));
          toast.success(`${questions.length} questions added from CSV`);
          setBulkFile(null);
        }
      } catch (error) {
        console.error('CSV Parsing error:', error);
        toast.error('Failed to parse CSV file');
      } finally {
        setUploadingBulk(false);
      }
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
      setUploadingBulk(false);
    };
    reader.readAsText(bulkFile);
  };

  const removeQuestion = (index) => {
    setExamData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
    toast.success('Question removed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (examData.questions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }

    // Calculate total marks
    const totalMarks = examData.questions.reduce((sum, q) => sum + Number(q.marks), 0);

    setLoading(true);
    try {
      await examService.create({
        ...examData,
        totalMarks,
        // Ensure all numeric fields are numbers just in case
        duration: Number(examData.duration),
        passingPercentage: Number(examData.passingPercentage),
        negativeMarking: Number(examData.negativeMarking)
      });
      toast.success('Exam created successfully');
      navigate('/admin/exams');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create exam');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Exam</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Create a new exam with questions
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Exam Details */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Exam Details</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Exam Title *
              </label>
              <input
                type="text"
                name="title"
                value={examData.title}
                onChange={handleExamChange}
                className="input-field w-full"
                placeholder="Enter exam title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Description
              </label>
              <textarea
                name="description"
                value={examData.description}
                onChange={handleExamChange}
                className="input-field w-full min-h-[100px]"
                placeholder="Enter exam description"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  name="duration"
                  value={examData.duration}
                  onChange={handleExamChange}
                  className="input-field w-full"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Passing Percentage
                </label>
                <input
                  type="number"
                  name="passingPercentage"
                  value={examData.passingPercentage}
                  onChange={handleExamChange}
                  className="input-field w-full"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Negative Marking
                </label>
                <input
                  type="number"
                  name="negativeMarking"
                  value={examData.negativeMarking}
                  onChange={handleExamChange}
                  className="input-field w-full"
                  min="0"
                  step="0.25"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isPublished"
                  id="isPublished"
                  checked={examData.isPublished}
                  onChange={handleExamChange}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label htmlFor="isPublished" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Publish exam immediately
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="randomizeQuestions"
                  id="randomizeQuestions"
                  checked={examData.randomizeQuestions}
                  onChange={handleExamChange}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label htmlFor="randomizeQuestions" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Randomize questions for each student
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Add Question */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add Question</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Question Type *
                </label>
                <select
                  name="type"
                  value={currentQuestion.type}
                  onChange={handleQuestionChange}
                  className="input-field w-full"
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="trueFalse">True/False</option>
                  <option value="shortAnswer">Short Answer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Marks *
                </label>
                <input
                  type="number"
                  name="marks"
                  value={currentQuestion.marks}
                  onChange={handleQuestionChange}
                  className="input-field w-full"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Category (e.g., Math, Science)
                </label>
                <input
                  type="text"
                  name="category"
                  value={currentQuestion.category}
                  onChange={handleQuestionChange}
                  className="input-field w-full"
                  placeholder="General"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Question Text *
              </label>
              <textarea
                name="questionText"
                value={currentQuestion.questionText}
                onChange={handleQuestionChange}
                className="input-field w-full min-h-[80px]"
                placeholder="Enter your question"
                required
              />
            </div>

            {currentQuestion.type === 'mcq' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Options *
                </label>
                <div className="space-y-2">
                  {currentQuestion.options.map((option, index) => (
                    <input
                      key={index}
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="input-field w-full"
                      placeholder={`Option ${index + 1}`}
                      required
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Correct Answer *
              </label>
              <input
                type="text"
                name="correctAnswer"
                value={currentQuestion.correctAnswer}
                onChange={handleQuestionChange}
                className="input-field w-full"
                placeholder={
                  currentQuestion.type === 'mcq' ? 'Enter the exact option text' :
                  currentQuestion.type === 'trueFalse' ? 'Enter "true" or "false"' :
                  'Enter the correct answer'
                }
                required
              />
              {currentQuestion.type === 'trueFalse' && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Enter "true" or "false" (case-insensitive)
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={addQuestion}
              className="btn-primary flex items-center gap-2"
            >
              <HiPlus className="w-5 h-5" />
              Add Question
            </button>
          </div>
        </div>
        {/* Bulk Upload (CSV) */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Bulk Upload Questions</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Upload a CSV file to add multiple questions at once. 
            Format: <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">type,questionText,options,correctAnswer,marks,category</code>
            <br />
            <span className="text-xs">* options should be separated by | (e.g., Opt1|Opt2|Opt3|Opt4)</span>
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setBulkFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 dark:text-gray-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:text-sm file:font-semibold
                file:bg-primary-50 file:text-primary-700
                dark:file:bg-primary-900/30 dark:file:text-primary-400
                hover:file:bg-primary-100 dark:hover:file:bg-primary-900/40"
            />
            <button
              type="button"
              onClick={handleBulkUpload}
              disabled={uploadingBulk}
              className="w-full sm:w-auto px-4 py-2 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors font-medium disabled:opacity-50"
            >
              {uploadingBulk ? 'Uploading...' : 'Upload CSV'}
            </button>
          </div>
        </div>

        {/* Questions List */}
        {examData.questions.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Questions ({examData.questions.length})
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Marks: {examData.questions.reduce((sum, q) => sum + q.marks, 0)}
              </p>
            </div>
            
            <div className="space-y-3">
              {examData.questions.map((q, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                          Q{index + 1}
                        </span>
                        <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">
                          {q.type === 'mcq' ? 'MCQ' : q.type === 'trueFalse' ? 'True/False' : 'Short Answer'}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {q.marks} mark{q.marks > 1 ? 's' : ''}
                        </span>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white mb-1">
                        {q.questionText}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Correct: {q.correctAnswer}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <HiTrash className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/exams')}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || examData.questions.length === 0}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <HiSave className="w-5 h-5" />
            {loading ? 'Creating...' : 'Create Exam'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateExam;
