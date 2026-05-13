import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAuth } from './context/AuthContext';
import AppLayout from './layouts/AppLayout';
import AdminEvaluationPage from './pages/AdminEvaluationPage';
import CreateIdeaPage from './pages/CreateIdeaPage';
import DashboardPage from './pages/DashboardPage';
import IdeaDetailPage from './pages/IdeaDetailPage';
import IdeaListPage from './pages/IdeaListPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminRoute from './routes/AdminRoute';
import ProtectedRoute from './routes/ProtectedRoute';

function SubmitterOnlyRoute({ children }) {
  const { role } = useAuth();

  if (role !== 'submitter') {
    return <Navigate to="/ideas" replace />;
  }

  return children;
}

function AdminPlaceholderPage() {
  return (
    <section className="rounded-lg bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold">Admin Area</h1>
      <p className="mt-2 text-sm text-slate-600">
        Redirecting to dashboard...
      </p>
    </section>
  );
}

function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/ideas" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <div className="p-6 text-sm text-slate-600">Loading...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomeRedirect />} />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/ideas" element={<IdeaListPage />} />
          <Route
            path="/ideas/create"
            element={
              <SubmitterOnlyRoute>
                <CreateIdeaPage />
              </SubmitterOnlyRoute>
            }
          />
          <Route
            path="/ideas/:ideaId/edit"
            element={
              <SubmitterOnlyRoute>
                <CreateIdeaPage />
              </SubmitterOnlyRoute>
            }
          />
          <Route path="/ideas/:ideaId" element={<IdeaDetailPage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/evaluate/:ideaId" element={<AdminEvaluationPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
