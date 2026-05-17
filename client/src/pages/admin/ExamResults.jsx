import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  HiChevronLeft, 
  HiDownload, 
  HiUsers, 
  HiChartPie, 
  HiClipboardCheck,
  HiClock,
  HiCheckCircle,
  HiXCircle
} from 'react-icons/hi';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import resultService from '../../services/resultService';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ExamResults = () => {
  const { examId } = useParams();
  const [results, setResults] = useState([]);
  const [examInfo, setExamInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [examId]);

  const loadResults = async () => {
    try {
      const res = await resultService.getExamResults(examId);
      const data = res.data.data || [];
      setResults(data);
      if (data.length > 0) {
        setExamInfo(data[0].examId);
      }
    } catch (error) {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Total Participants', value: results.length, icon: HiUsers, color: 'text-blue-600 bg-blue-50' },
    { 
      label: 'Pass Rate', 
      value: results.length > 0 ? `${Math.round((results.filter(r => r.passed).length / results.length) * 100)}%` : '0%', 
      icon: HiClipboardCheck, 
      color: 'text-green-600 bg-green-50' 
    },
    { 
      label: 'Average Score', 
      value: results.length > 0 ? `${Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / results.length)}%` : '0%', 
      icon: HiChartPie, 
      color: 'text-purple-600 bg-purple-50' 
    },
  ];

  const scoreData = {
    labels: ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'],
    datasets: [
      {
        label: 'Number of Students',
        data: [
          results.filter(r => r.percentage <= 20).length,
          results.filter(r => r.percentage > 20 && r.percentage <= 40).length,
          results.filter(r => r.percentage > 40 && r.percentage <= 60).length,
          results.filter(r => r.percentage > 60 && r.percentage <= 80).length,
          results.filter(r => r.percentage > 80).length,
        ],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 6,
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/exams" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <HiChevronLeft className="w-6 h-6 text-gray-600" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Exam Results</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {examInfo?.title || 'Exam Results Overview'}
            </p>
          </div>
        </div>
        <button 
          onClick={() => toast.success('Export started...')}
          className="btn-primary flex items-center gap-2"
        >
          <HiDownload className="w-5 h-5" />
          Export Results
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Distribution */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Score Distribution</h3>
          <div className="h-64">
            <Bar 
              data={scoreData} 
              options={{ 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
              }} 
            />
          </div>
        </div>

        {/* Results Table */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700">
             <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Participants</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400 text-center">Score</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400 text-center">Time</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.length > 0 ? (
                  results.map((result) => (
                    <tr key={result._id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center text-xs font-bold text-primary-600">
                            {result.userId?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{result.userId?.name || 'Deleted User'}</p>
                            <p className="text-xs text-gray-500">{result.userId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          {result.score}/{result.totalMarks}
                        </span>
                        <p className="text-[10px] text-gray-500">{result.percentage}%</p>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <HiClock className="w-3 h-3" />
                          {Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold rounded-full ${
                          result.passed 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {result.passed ? <HiCheckCircle className="w-3 h-3" /> : <HiXCircle className="w-3 h-3" />}
                          {result.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-gray-500">
                      No results found for this exam
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamResults;