import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  HiHome,
  HiDocumentText,
  HiUsers,
  HiChartBar,
  HiChevronLeft,
  HiChevronRight,
  HiX,
  HiCog,
} from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: HiHome, exact: true },
  { to: '/admin/exams', label: 'Exams', icon: HiDocumentText },
  { to: '/admin/students', label: 'Students', icon: HiUsers },
  { to: '/admin/examiners', label: 'Examiners', icon: HiUsers },
  { to: '/admin/settings', label: 'Settings', icon: HiCog },
];

const studentLinks = [
  { to: '/student', label: 'Dashboard', icon: HiHome, exact: true },
  { to: '/student/results', label: 'Results', icon: HiChartBar },
];

const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const links = (user?.role === 'admin' || user?.role === 'examiner') ? adminLinks : studentLinks;

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname.startsWith(link.to);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
        {!collapsed && (
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
              E
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              Exam<span className="text-primary-600">Pro</span>
            </span>
          </Link>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md mx-auto">
            E
          </div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link);
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen?.(false)}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group ${
                active
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
              title={collapsed ? link.label : undefined}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  active
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                }`}
              />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle (desktop only) */}
      <div className="hidden lg:block p-3 border-t border-gray-100 dark:border-gray-700">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200"
        >
          {collapsed ? (
            <HiChevronRight className="w-5 h-5" />
          ) : (
            <HiChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 h-screen sticky top-0 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-900 shadow-2xl">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <HiX className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
