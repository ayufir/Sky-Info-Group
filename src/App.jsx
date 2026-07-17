import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import FloatingActionButton from './components/FloatingActionButton';
import Dashboard from './pages/Dashboard';
import Workers from './pages/Workers';
import Salaries from './pages/Salaries';
import Attendance from './pages/Attendance';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Trash from './pages/Trash';
import AdminLogin from './pages/AdminLogin';
import { isLoggedIn, isGuestMode } from './utils/auth';

const ProtectedRoute = ({ children }) => {
  if (!isLoggedIn() && !isGuestMode()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  // Disabling dark mode entirely as per user preference for a professional light UI
  const darkMode = false;

  useEffect(() => {
    localStorage.setItem('salary_manager_theme', 'light');
    document.documentElement.classList.remove('dark');
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-transparent text-slate-800 transition-colors duration-300">
        {(isLoggedIn() || isGuestMode()) && <Navbar />}
        <main className="animate-fade-in-up duration-500">
          <Routes>
            <Route path="/login" element={<AdminLogin />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workers"
              element={
                <ProtectedRoute>
                  <Workers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/salaries"
              element={
                <ProtectedRoute>
                  <Salaries />
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance"
              element={
                <ProtectedRoute>
                  <Attendance />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trash"
              element={
                <ProtectedRoute>
                  <Trash />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {(isLoggedIn() || isGuestMode()) && (
          <>
            <BottomNav />
            <FloatingActionButton />
          </>
        )}
      </div>
    </Router>
  );
}

export default App;
