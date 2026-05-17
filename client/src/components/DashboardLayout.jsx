import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { HiMenu, HiSun, HiMoon, HiLogout, HiUser } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Sidebar from './Sidebar';

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/exams': 'Manage Exams',
  '/admin/exams/create': 'Create Exam',
  '/admin/students': 'Manage Students',
  '/admin/settings': 'System Settings',
  '/student': 'Dashboard',
  '/student/results': 'My Results',
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getTitle = () => {
    // Check exact match first
    if (pageTitles[location.pathname]) return pageTitles[location.pathname];
    // Check partial matches for dynamic routes
    if (location.pathname.includes('/edit')) return 'Edit Exam';
    if (location.pathname.includes('/results/')) return 'Exam Results';
    if (location.pathname.includes('/exam/')) return 'Take Exam';
    if (location.pathname.includes('/result/')) return 'Exam Result';
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-background dark:bg-gray-900 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <HiMenu className="w-6 h-6" />
              </button>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                {getTitle()}
              </h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                aria-label="Toggle dark mode"
              >
                {darkMode ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>

              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800">
                <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                  <HiUser className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize leading-tight">
                    {user?.role}
                  </p>
                </div>
              </div>

              <button
                onClick={logout}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
                aria-label="Logout"
                title="Logout"
              >
                <HiLogout className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
