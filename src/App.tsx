import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';

// Pages
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PublicDonorSearch } from './pages/PublicDonorSearch';
import { UserDashboard } from './pages/UserDashboard';
import { DonorList } from './pages/DonorList';
import { AddDonor } from './pages/AddDonor';
import { EditDonor } from './pages/EditDonor';
import { RequestList } from './pages/RequestList';
import { AddRequest } from './pages/AddRequest';
import { AdminDashboard } from './pages/AdminDashboard';
import { UserManagement } from './pages/UserManagement';
import { DonationList } from './pages/DonationList';
import { ProfilePage } from './pages/ProfilePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div id="app-root" className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white flex flex-col font-sans transition-colors duration-200">
          {/* Notification Toast system */}
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'font-sans font-semibold text-sm',
              duration: 4000,
              style: {
                background: '#121216',
                color: '#ffffff',
                border: '1px solid #2a2a32',
                borderRadius: '12px',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)',
              },
            }}
          />

          {/* Navigation bar */}
          <Navbar />

          {/* Main content body */}
          <main className="flex-1">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/search" element={<PublicDonorSearch />} />

              {/* Protected standard members routes */}
              <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
              <Route path="/donors" element={<ProtectedRoute><DonorList /></ProtectedRoute>} />
              <Route path="/donors/add" element={<ProtectedRoute><AddDonor /></ProtectedRoute>} />
              <Route path="/donors/:id/edit" element={<ProtectedRoute><EditDonor /></ProtectedRoute>} />
              <Route path="/requests" element={<ProtectedRoute><RequestList /></ProtectedRoute>} />
              <Route path="/requests/add" element={<ProtectedRoute><AddRequest /></ProtectedRoute>} />
              <Route path="/donations" element={<ProtectedRoute><DonationList /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

              {/* Protected administrative control routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />

              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Footer Component */}
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
