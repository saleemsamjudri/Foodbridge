import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './layouts/Navbar';
import Footer from './layouts/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import BrowseFoodPage from './pages/BrowseFoodPage';
import FoodDetailPage from './pages/FoodDetailPage';
import AboutPage from './pages/AboutPage';
import HowItWorksPage from './pages/HowItWorksPage';
import SafetyStandardsPage from './pages/SafetyStandardsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import AddDonationPage from './pages/donor/AddDonationPage';
import MyDonationsPage from './pages/donor/MyDonationsPage';
import IncomingRequestsPage from './pages/donor/IncomingRequestsPage';
import CompletedDonationsPage from './pages/donor/CompletedDonationsPage';

// NGO Pages
import NGODashboard from './pages/ngo/NGODashboard';
import MyRequestsPage from './pages/ngo/MyRequestsPage';
import ApprovedPickupsPage from './pages/ngo/ApprovedPickupsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminNGOVerificationPage from './pages/admin/AdminNGOVerificationPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminDonationsPage from './pages/admin/AdminDonationsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

const App = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cream text-ink">
      <Routes>
        
        {/* Donor Protected Dashboard Routes */}
        <Route
          path="/donor"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <DonorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/add-donation"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <AddDonationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/my-donations"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <MyDonationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/requests"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <IncomingRequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/completed"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <CompletedDonationsPage />
            </ProtectedRoute>
          }
        />

        {/* NGO Protected Dashboard Routes */}
        <Route
          path="/ngo"
          element={
            <ProtectedRoute allowedRoles={['ngo']}>
              <NGODashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo/requests"
          element={
            <ProtectedRoute allowedRoles={['ngo']}>
              <MyRequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo/pickups"
          element={
            <ProtectedRoute allowedRoles={['ngo']}>
              <ApprovedPickupsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Protected Console Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/verifications"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminNGOVerificationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/donations"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDonationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReportsPage />
            </ProtectedRoute>
          }
        />

        {/* Shared Authenticated Routes */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Standard Website Shell (Navbar & Footer) */}
        <Route
          path="*"
          element={
            <>
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/browse" element={<BrowseFoodPage />} />
                  <Route path="/donations/:id" element={<FoodDetailPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/safety" element={<SafetyStandardsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </>
          }
        />

      </Routes>
    </div>
  );
};

export default App;
