import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import DashboardPage from '../pages/DashboardPage';
import UsersPage from '../pages/UsersPage';
import CoursesPage from '../pages/CoursesPage';
import CoursePlayerPage from '../pages/CoursePlayerPage';
import ContentLibraryPage from '../pages/ContentLibraryPage';
import AssessmentsPage from '../pages/AssessmentsPage';
import CertificatesPage from '../pages/CertificatesPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import PlacementsPage from '../pages/PlacementsPage';
import AiAssistantPage from '../pages/AiAssistantPage';
import GovernancePage from '../pages/GovernancePage';
import ProfilePage from '../pages/ProfilePage';
import VerifyCertificatePage from '../pages/VerifyCertificatePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify" element={<VerifyCertificatePage />} />
      <Route path="/verify/:certificateNumber" element={<VerifyCertificatePage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CoursePlayerPage />} />
        <Route path="content" element={<ContentLibraryPage />} />
        <Route path="assessments" element={<AssessmentsPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="placements" element={<PlacementsPage />} />
        <Route path="ai-assistant" element={<AiAssistantPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="governance"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ORG_ADMIN']}>
              <GovernancePage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
