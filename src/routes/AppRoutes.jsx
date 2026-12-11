import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import DashboardLayout from '../layout/DashboardLayout';
import LandingPage from '../pages/LandingPage';
import RegisterPage from '../pages/RegisterPage';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import ProfilePage from '../pages/ProfilePage';
import ResumeAnalyzerPage from '../pages/ResumeAnalyzerPage';
import SkillAssessmentPage from '../pages/SkillAssessmentPage';
import SkillGapAnalysisPage from '../pages/SkillGapAnalysisPage';
import CareerRecommendationsPage from '../pages/CareerRecommendationsPage';
import LearningRoadmapPage from '../pages/LearningRoadmapPage';
import ProgressTrackerPage from '../pages/ProgressTrackerPage';
import AiAssistantPage from '../pages/AiAssistantPage';
import SettingsPage from '../pages/SettingsPage';

function RequireAuth() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minBlockSize: '100dvh', display: 'grid', placeItems: 'center' }}>
        <p className="text-secondary">Loading your SkillBridge AI workspace...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ notice: 'Please log in or create an account to access your dashboard.' }}
      />
    );
  }

  return <Outlet />;
}

/**
 * Central route configuration for SkillGap AI.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Student Dashboard Workspace Routes */}
      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzerPage />} />
          <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
          <Route path="/skill-gap" element={<SkillGapAnalysisPage />} />
          <Route path="/careers" element={<CareerRecommendationsPage />} />
          <Route path="/roadmap" element={<LearningRoadmapPage />} />
          <Route path="/progress" element={<ProgressTrackerPage />} />
          <Route path="/assistant" element={<AiAssistantPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Redirect unknown routes back to Landing Page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
