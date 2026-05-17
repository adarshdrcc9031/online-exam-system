import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HiClock, HiFlag, HiCheck, HiChevronLeft, HiChevronRight, HiExclamation, HiVideoCamera, HiEye, HiEyeOff } from 'react-icons/hi';
import examService from '../../services/examService';
import resultService from '../../services/resultService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const TakeExam = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [exam, setExam] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [markedForReview, setMarkedForReview] = useState({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    loadExam();
  }, [id]);

  useEffect(() => {
    if (!exam || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [exam, timeLeft]);

  // Tab switch detection & Security
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount(prev => prev + 1);
        toast.warning('Warning: Tab switch detected!', { duration: 3000 });
      }
    };

    const handleContextMenu = (e) => e.preventDefault();
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'u')) {
        e.preventDefault();
        toast.error('Copy/Paste/View Source is disabled during exam');
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement) {
        toast.error('Please stay in fullscreen mode!');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        toast.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Auto-save answers to localStorage
  useEffect(() => {
    if (exam && Object.keys(answers).length > 0) {
      localStorage.setItem(`exam_${id}_answers`, JSON.stringify(answers));
    }
  }, [answers, id, exam]);

  const loadExam = async () => {
    try {
      const res = await examService.attempt(id);
      setExam(res.data.data);
      setTimeLeft(res.data.data.duration * 60); // Convert to seconds
      setStartTime(Date.now());
      
      // Load saved answers if any
      const savedAnswers = localStorage.getItem(`exam_${id}_answers`);
      if (savedAnswers) {
        setAnswers(JSON.parse(savedAnswers));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load exam');
      navigate('/student');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const toggleReview = (questionId) => {
    setMarkedForReview(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      
      const answersArray = Object.entries(answers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer
      }));

      const res = await resultService.submit({
        examId: id,
        answers: answersArray,
        timeTaken,
        tabSwitchCount
      });

      // Clear saved answers
      localStorage.removeItem(`exam_${id}_answers`);
      
      toast.success('Exam submitted successfully!');
      navigate(`/student/result/${res.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit exam');
    } finally {
      setSubmitting(false);
      setShowConfirmSubmit(false);
    }
  }, [answers, id, startTime, tabSwitchCount, submitting, navigate]);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = exam?.questions?.length || 0;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Exam not found</p>
      </div>
    );
  }

  const question = exam.questions[currentQuestion];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{exam.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Question {currentQuestion + 1} of {totalQuestions}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              timeLeft < 60 
                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse'
                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            }`}>
              <HiClock className="w-5 h-5" />
              <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>

            {/* Fullscreen Button */}
            {!isFullscreen && (
              <button
                onClick={toggleFullscreen}
                className="px-4 py-2 bg-orange-100 text-orange-600 rounded-lg font-semibold animate-bounce"
              >
                Go Fullscreen
              </button>
            )}

            {/* Submit Button */}
            <button
              onClick={() => setShowConfirmSubmit(true)}
              disabled={submitting}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <HiCheck className="w-5 h-5" />
              Submit
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
            <span>Progress</span>
            <span>{answeredCount}/{totalQuestions} answered</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Tab Switch Warning */}
        {tabSwitchCount > 0 && (
          <div className="mt-3 flex items-center gap-2 text-orange-600 dark:text-orange-400 text-sm">
            <HiExclamation className="w-4 h-4" />
            <span>Tab switches detected: {tabSwitchCount}</span>
          </div>
        )}
      </div>

      {/* Question and Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Question Area */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="mb-6">
            <span className="inline-block px-3 py-1 text-xs font-semibold bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full mb-3">
              {question.type === 'mcq' ? 'Multiple Choice' : question.type === 'trueFalse' ? 'True/False' : 'Short Answer'}
            </span>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {question.questionText}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Marks: {question.marks}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {question.type === 'mcq' && question.options?.map((option, index) => (
              <label
                key={index}
                className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  answers[question._id] === option
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <input
                  type="radio"
                  name={`question_${question._id}`}
                  value={option}
                  checked={answers[question._id] === option}
                  onChange={() => handleAnswer(question._id, option)}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="ml-3 text-gray-900 dark:text-white">{option}</span>
              </label>
            ))}

            {question.type === 'trueFalse' && (
              <>
                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    answers[question._id] === 'true'
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question_${question._id}`}
                    value="true"
                    checked={answers[question._id] === 'true'}
                    onChange={() => handleAnswer(question._id, 'true')}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="ml-3 text-gray-900 dark:text-white">True</span>
                </label>
                <label
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    answers[question._id] === 'false'
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question_${question._id}`}
                    value="false"
                    checked={answers[question._id] === 'false'}
                    onChange={() => handleAnswer(question._id, 'false')}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="ml-3 text-gray-900 dark:text-white">False</span>
                </label>
              </>
            )}

            {question.type === 'shortAnswer' && (
              <textarea
                value={answers[question._id] || ''}
                onChange={(e) => handleAnswer(question._id, e.target.value)}
                className="input-field w-full min-h-[120px]"
                placeholder="Type your answer here..."
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => toggleReview(question._id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                markedForReview[question._id]
                  ? 'border-orange-500 bg-orange-50 text-orange-600'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <HiFlag className="w-5 h-5" />
              {markedForReview[question._id] ? 'Unmark Review' : 'Mark for Review'}
            </button>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <HiChevronLeft className="w-5 h-5" />
              Previous
            </button>

            <button
              onClick={() => setCurrentQuestion(prev => Math.min(totalQuestions - 1, prev + 1))}
              disabled={currentQuestion === totalQuestions - 1}
              className="flex items-center gap-2 px-4 py-2 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <HiChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Question Navigator */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Question Navigator</h4>
          <div className="grid grid-cols-4 gap-2">
            {exam.questions.map((q, index) => (
              <button
                key={q._id}
                onClick={() => setCurrentQuestion(index)}
                className={`p-2 text-sm font-medium rounded-lg transition-all relative ${
                  currentQuestion === index
                    ? 'bg-primary-600 text-white'
                    : markedForReview[q._id]
                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                    : answers[q._id]
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {index + 1}
                {markedForReview[q._id] && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></div>
                )}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-primary-600 rounded"></div>
              <span className="text-gray-600 dark:text-gray-400">Current</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 rounded"></div>
              <span className="text-gray-600 dark:text-gray-400">Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-100 dark:bg-orange-900/30 rounded"></div>
              <span className="text-gray-600 dark:text-gray-400">Review</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-100 dark:bg-gray-700 rounded"></div>
              <span className="text-gray-600 dark:text-gray-400">Not Answered</span>
            </div>
          </div>

          {/* Mock Proctoring */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
             <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
               <HiVideoCamera className="text-red-500" />
               AI Proctoring
             </h4>
             <div className="aspect-video bg-gray-900 rounded-lg relative overflow-hidden flex items-center justify-center">
                <div className="text-white text-xs text-center p-2 opacity-50">
                  <div className="w-12 h-12 border-2 border-dashed border-white/30 rounded-full animate-spin mx-auto mb-2"></div>
                  Proctoring Active...
                </div>
                <div className="absolute top-2 right-2 flex gap-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] text-white">REC</span>
                </div>
                <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-[10px] text-white">
                   User: {user?.name || 'Student'}
                </div>
             </div>
             <p className="text-[10px] text-gray-500 mt-2 italic text-center">
               * Monitoring for eye movement and tab switching
             </p>
          </div>
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <HiFlag className="w-6 h-6 text-orange-600" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Submit Exam?
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You have answered {answeredCount} out of {totalQuestions} questions.
              Are you sure you want to submit?
            </p>
            {tabSwitchCount > 0 && (
              <p className="text-sm text-orange-600 dark:text-orange-400 mb-4">
                Note: {tabSwitchCount} tab switch(es) detected
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeExam;
