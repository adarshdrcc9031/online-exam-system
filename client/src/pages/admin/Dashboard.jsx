import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  HiUserGroup, 
  HiDocumentText, 
  HiChartBar, 
  HiClipboardCheck, 
  HiTrendingUp, 
  HiPlus,
  HiUsers,
  HiCog
} from 'react-icons/hi';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import resultService from '../../services/resultService';
import toast from 'react-hot-toast';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await resultService.getAnalytics();
      setAnalytics(res.data.data);
    } catch (error) {
      toast.error('Failed to load analytics');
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

  const stats = [
    { 
      label: 'Total Students', 
      value: analytics?.totalStudents || 0, 
      icon: HiUserGroup, 
      color: 'bg-blue-500', 
      change: `+${analytics?.growth?.students || 0}%`,
      link: '/admin/students'
    },
    { 
      label: 'Total Exams', 
      value: analytics?.totalExams || 0, 
      icon: HiDocumentText, 
      color: 'bg-purple-500', 
      change: `+${analytics?.growth?.exams || 0}%`,
      link: '/admin/exams'
    },
    { 
      label: 'Published Exams', 
      value: analytics?.publishedExams || 0, 
      icon: HiClipboardCheck, 
      color: 'bg-green-500', 
      change: 'Active',
      link: '/admin/exams'
    },
    { 
      label: 'Total Attempts', 
      value: analytics?.totalResults || 0, 
      icon: HiChartBar, 
      color: 'bg-orange-500', 
      change: `+${analytics?.growth?.results || 0}%`,
      link: '/admin/exams'
    },
  ];

  const quickActions = [
    { label: 'Create Exam', icon: HiPlus, link: '/admin/exams/create', color: 'text-primary-600 bg-primary-50 dark:bg-primary-900/20' },
    { label: 'Manage Students', icon: HiUsers, link: '/admin/students', color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
    { label: 'System Settings', icon: HiCog, link: '/admin/settings', color: 'text-gray-600 bg-gray-50 dark:bg-gray-900/20' },
  ];

  const examStatsData = {
    labels: analytics?.examStats?.map(e => e.examTitle) || [],
    datasets: [
      {
        label: 'Average Score (%)',
        data: analytics?.examStats?.map(e => e.avgScore) || [],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const passRateData = {
    labels: ['Passed', 'Failed'],
    datasets: [
      {
        data: [analytics?.passRate || 0, 100 - (analytics?.passRate || 0)],
        backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
        borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        {quickActions.map((action, index) => (
          <Link
            key={index}
            to={action.link}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-transform hover:scale-105 ${action.color}`}
          >
            <action.icon className="w-5 h-5" />
            {action.label}
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Link 
            key={index} 
            to={stat.link}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center">
                  <HiTrendingUp className="w-3 h-3 mr-1" />
                  {stat.change} {stat.change !== 'Active' && 'this month'}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Average Scores Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Average Scores by Exam
          </h3>
          <div className="h-64">
            {analytics?.examStats?.length > 0 ? (
              <Bar data={examStatsData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                No exam data available
              </div>
            )}
          </div>
        </div>

        {/* Pass Rate Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Overall Pass Rate
          </h3>
          <div className="h-64">
            <div className="flex items-center justify-center mb-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {analytics?.passRate || 0}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Pass Rate</p>
              </div>
            </div>
            <div className="h-40">
              <Doughnut data={passRateData} options={doughnutOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Results */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Results
          </h3>
          <Link to="/admin/exams" className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Student</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Exam</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Score</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.recentResults?.length > 0 ? (
                analytics.recentResults.map((result) => (
                  <tr key={result._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">{result.userId?.name || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">{result.examId?.title || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm font-semibold text-gray-900 dark:text-white">
                      {result.percentage}%
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        result.passed 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {result.passed ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">
                      {new Date(result.submittedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500 dark:text-gray-400">
                    No results yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
