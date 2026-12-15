import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

// Public Pages
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';

// Customer Pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import BookRide from '../pages/customer/BookRide';
import RideHistory from '../pages/customer/RideHistory';
import Payment from '../pages/customer/Payment';
import CustomerProfile from '../pages/customer/CustomerProfile';

// Driver Pages
import DriverDashboard from '../pages/driver/DriverDashboard';
import IncomingRequests from '../pages/driver/IncomingRequests';
import TripHistory from '../pages/driver/TripHistory';
import DriverProfile from '../pages/driver/DriverProfile';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageDrivers from '../pages/admin/ManageDrivers';
import PricingManagement from '../pages/admin/PricingManagement';
import Reports from '../pages/admin/Reports';

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />
      <div style={{ display: 'flex' }}>
        {isAuthenticated && <Sidebar />}
        <main style={{ flex: 1, minHeight: 'calc(100vh - 70px)' }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Customer Routes */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/book-ride"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <BookRide />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/ride-history"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RideHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/payment"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerProfile />
                </ProtectedRoute>
              }
            />

            {/* Driver Routes */}
            <Route
              path="/driver/dashboard"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/requests"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <IncomingRequests />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/trip-history"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <TripHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/profile"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <DriverProfile />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManageUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/drivers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManageDrivers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pricing"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <PricingManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Reports />
                </ProtectedRoute>
              }
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </>
  );
};

export default AppRoutes;
