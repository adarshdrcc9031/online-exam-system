import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HiAcademicCap, HiClock, HiChartBar, HiLightBulb, HiCheckCircle, HiXCircle, HiChevronLeft } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import resultService from '../../services/resultService';
import toast from 'react-hot-toast';

const ExamResult = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, [id]);

  const loadResult = async () => {
    try {
      const res = await resultService.getById(id);
      setResult(res.data.data);
    } catch (error) {
      toast.error('Failed to load result');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Result not found</p>
        <Link to="/student" className="text-primary-600 hover:underline mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const categoryData = result.analytics?.categoryPerformance 
    ? Object.entries(result.analytics.categoryPerformance).map(([name, value]) => ({ name, value }))
    : [];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Back Button */}
      <Link to="/student/results" className="flex items-center text-sm text-gray-500 hover:text-primary-600 transition-colors">
        <HiChevronLeft className="w-5 h-5" />
        Back to Results
      </Link>

      {/* Header Card */}
      <div className={`rounded-2xl p-8 text-white shadow-lg overflow-hidden relative ${
        result.passed ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-red-500 to-rose-600'
      }`}>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium opacity-80 uppercase tracking-wider">Exam Completed</h2>
              <h1 className="text-3xl font-bold mt-1">{result.examId?.title}</h1>
            </div>
            {result.passed ? (
              <HiAcademicCap className="w-16 h-16 opacity-30" />
            ) : (
              <HiXCircle className="w-16 h-16 opacity-30" />
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
              <p className="text-xs opacity-80">Score</p>
              <p className="text-2xl font-bold">{result.score} / {result.totalMarks}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
              <p className="text-xs opacity-80">Percentage</p>
              <p className="text-2xl font-bold">{result.percentage}%</p>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
              <p className="text-xs opacity-80">Rank</p>
              <p className="text-2xl font-bold">#{result.rank} <span className="text-sm font-normal opacity-70">/ {result.totalParticipants}</span></p>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
              <p className="text-xs opacity-80">Status</p>
              <p className="text-2xl font-bold">{result.passed ? 'PASSED' : 'FAILED'}</p>
            </div>
          </div>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Performance Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <HiChartBar className="text-primary-500" />
            Category Performance
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={80} stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                   cursor={{ fill: 'transparent' }}
                   contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {categoryData.map((entry, index) => (
                    <Cell key={index} fill={entry.value >= 75 ? '#10b981' : entry.value >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Stats & AI Suggestions */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Exam Info</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2 text-sm">
                  <HiClock /> Time Taken
                </span>
                <span className="font-medium text-gray-900 dark:text-white">{formatTime(result.timeTaken)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2 text-sm">
                  <HiLightBulb /> Tab Switches
                </span>
                <span className={`font-medium ${result.tabSwitchCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {result.tabSwitchCount}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-primary-50 dark:bg-primary-900/10 rounded-2xl p-6 border border-primary-100 dark:border-primary-900/30">
            <h3 className="text-lg font-semibold text-primary-900 dark:text-primary-100 mb-4 flex items-center gap-2">
              <HiLightBulb className="text-yellow-500" />
              AI Suggestions
            </h3>
            <ul className="space-y-3">
              {result.analytics?.suggestions?.map((suggestion, index) => (
                <li key={index} className="text-sm text-primary-800 dark:text-primary-200 flex items-start gap-2">
                  <span className="mt-1 w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0"></span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Answer Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Answer Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
           {result.answers?.map((ans, index) => (
             <div 
               key={index}
               className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                 ans.isCorrect 
                   ? 'border-green-100 bg-green-50 text-green-600 dark:bg-green-900/20 dark:border-green-900/30' 
                   : ans.selectedAnswer 
                     ? 'border-red-100 bg-red-50 text-red-600 dark:bg-red-900/20 dark:border-red-900/30'
                     : 'border-gray-100 bg-gray-50 text-gray-400 dark:bg-gray-700 dark:border-gray-600'
               }`}
             >
               <span className="text-xs font-bold mb-1">Q{index + 1}</span>
               {ans.isCorrect ? <HiCheckCircle className="w-5 h-5" /> : ans.selectedAnswer ? <HiXCircle className="w-5 h-5" /> : <span className="text-[10px]">Empty</span>}
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default ExamResult;