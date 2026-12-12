import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Common Components
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import Footer from './components/common/Footer';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EventsExplorerPage from './pages/EventsExplorerPage';
import EventDetailsPage from './pages/EventDetailsPage';
import VerifyCertificatePage from './pages/VerifyCertificatePage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import MyCertificatesPage from './pages/student/MyCertificatesPage';

// Coordinator Pages
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import CreateEventPage from './pages/coordinator/CreateEventPage';
import EditEventPage from './pages/coordinator/EditEventPage';
import EventAttendeesPage from './pages/coordinator/EventAttendeesPage';
import QRScannerPage from './pages/coordinator/QRScannerPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import EventApprovalsPage from './pages/admin/EventApprovalsPage';
import ManageClubsPage from './pages/admin/ManageClubsPage';
import ManageVenuesPage from './pages/admin/ManageVenuesPage';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-stone-950 text-stone-400">Loading campusEvents session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'coordinator') return <Navigate to="/coordinator" replace />;
    return <Navigate to="/student" replace />;
  }

  return children;
};

// Main App Layout Shell
const LayoutWrapper = () => {
  const location = useLocation();
  const isDashboardRoute = 
    location.pathname.startsWith('/student') || 
    location.pathname.startsWith('/coordinator') || 
    location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-stone-950 text-stone-100">
      <Navbar />
      <div className="flex-1 flex">
        {isDashboardRoute && <Sidebar />}
        <main className={`flex-1 ${isDashboardRoute ? 'p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full' : ''}`}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<EventsExplorerPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/verify/:identifier" element={<VerifyCertificatePage />} />

            {/* Student Protected Routes */}
            <Route path="/student" element={
              <ProtectedRoute allowedRoles={['student', 'admin', 'coordinator']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/registrations" element={
              <ProtectedRoute allowedRoles={['student', 'admin', 'coordinator']}>
                <MyRegistrationsPage />
              </ProtectedRoute>
            } />
            <Route path="/student/certificates" element={
              <ProtectedRoute allowedRoles={['student', 'admin', 'coordinator']}>
                <MyCertificatesPage />
              </ProtectedRoute>
            } />

            {/* Coordinator Protected Routes */}
            <Route path="/coordinator" element={
              <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/coordinator/create-event" element={
              <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                <CreateEventPage />
              </ProtectedRoute>
            } />
            <Route path="/coordinator/events/:id/edit" element={
              <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                <EditEventPage />
              </ProtectedRoute>
            } />
            <Route path="/coordinator/events/:eventId/attendees" element={
              <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                <EventAttendeesPage />
              </ProtectedRoute>
            } />
            <Route path="/coordinator/scan" element={
              <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                <QRScannerPage />
              </ProtectedRoute>
            } />

            {/* Admin Protected Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/approvals" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EventApprovalsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/clubs" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageClubsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/venues" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageVenuesPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/students" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageStudentsPage />
              </ProtectedRoute>
            } />

            {/* Catch All Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      {!isDashboardRoute && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <LayoutWrapper />
      </AuthProvider>
    </Router>
  );
}

export default App;
