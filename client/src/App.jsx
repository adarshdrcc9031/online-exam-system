import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageExams from './pages/admin/ManageExams';
import CreateExam from './pages/admin/CreateExam';
import EditExam from './pages/admin/EditExam';
import ManageStudents from './pages/admin/ManageStudents';
import ManageExaminers from './pages/admin/ManageExaminers';
import ExamResults from './pages/admin/ExamResults';
import SystemSettings from './pages/admin/SystemSettings';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import TakeExam from './pages/student/TakeExam';
import ExamResult from './pages/student/ExamResult';
import MyResults from './pages/student/MyResults';

import NotFound from './pages/NotFound';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { borderRadius: '12px', padding: '16px' },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin', 'examiner']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="exams" element={<ManageExams />} />
              <Route path="exams/create" element={<CreateExam />} />
              <Route path="exams/:id/edit" element={<EditExam />} />
              <Route path="students" element={<ManageStudents />} />
              <Route path="examiners" element={<ManageExaminers />} />
              <Route path="results/:examId" element={<ExamResults />} />
              <Route path="settings" element={<SystemSettings />} />
            </Route>

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute roles={['student']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="exam/:id" element={<TakeExam />} />
              <Route path="result/:id" element={<ExamResult />} />
              <Route path="results" element={<MyResults />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
