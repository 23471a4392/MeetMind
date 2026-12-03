import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MeetingsPage = lazy(() =>
  import('./pages/MeetingsPage').then((m) => ({ default: m.MeetingsPage }))
);
const CreateMeetingPage = lazy(() =>
  import('./pages/CreateMeetingPage').then((m) => ({ default: m.CreateMeetingPage }))
);
const MeetingDetailPage = lazy(() =>
  import('./pages/MeetingDetailPage').then((m) => ({ default: m.MeetingDetailPage }))
);
const CaptureStudioPage = lazy(() =>
  import('./pages/CaptureStudioPage').then((m) => ({ default: m.CaptureStudioPage }))
);
const TranscriptEditorPage = lazy(() =>
  import('./pages/TranscriptEditorPage').then((m) => ({ default: m.TranscriptEditorPage }))
);
const NotesGeneratorPage = lazy(() =>
  import('./pages/NotesGeneratorPage').then((m) => ({ default: m.NotesGeneratorPage }))
);
const NotesLibraryPage = lazy(() =>
  import('./pages/NotesLibraryPage').then((m) => ({ default: m.NotesLibraryPage }))
);
const ActionItemsPage = lazy(() =>
  import('./pages/ActionItemsPage').then((m) => ({ default: m.ActionItemsPage }))
);
const TaskDetailPage = lazy(() =>
  import('./pages/TaskDetailPage').then((m) => ({ default: m.TaskDetailPage }))
);
const DecisionsPage = lazy(() =>
  import('./pages/DecisionsPage').then((m) => ({ default: m.DecisionsPage }))
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const HelpPage = lazy(() => import('./pages/HelpPage').then((m) => ({ default: m.HelpPage })));
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div style={{ padding: 36, textAlign: 'center' }} className="muted" role="status">
    Loading view…
  </div>
);

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, ready } = useApp();
  if (!ready) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }} className="muted">
        Loading MeetMind workspace…
      </div>
    );
  }
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const HelpRouteWrapper: React.FC = () => {
  const { currentUser, ready } = useApp();
  if (!ready) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }} className="muted">
        Loading MeetMind workspace…
      </div>
    );
  }
  if (currentUser) {
    return (
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HelpPage />} />
        </Route>
      </Routes>
    );
  }
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
      <header className="topbar">
        <Link to="/" className="brand-mark">
          <span className="brand-badge">M</span>
          <span>MeetMind</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/" className="btn btn-ghost btn-sm">
            Home
          </Link>
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign In
          </Link>
        </div>
      </header>
      <main className="page-content">
        <HelpPage />
      </main>
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/help" element={<HelpRouteWrapper />} />

        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/meetings" element={<MeetingsPage />} />
          <Route path="/meetings/new" element={<CreateMeetingPage />} />
          <Route path="/meetings/:id" element={<MeetingDetailPage />} />
          <Route path="/meetings/:id/edit" element={<CreateMeetingPage />} />
          <Route path="/capture" element={<CaptureStudioPage />} />
          <Route path="/transcripts" element={<TranscriptEditorPage />} />
          <Route path="/transcripts/:id" element={<TranscriptEditorPage />} />
          <Route path="/notes-generator" element={<NotesGeneratorPage />} />
          <Route path="/notes" element={<NotesLibraryPage />} />
          <Route path="/notes/:id" element={<NotesLibraryPage />} />
          <Route path="/action-items" element={<ActionItemsPage />} />
          <Route path="/action-items/:id" element={<TaskDetailPage />} />
          <Route path="/decisions" element={<DecisionsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;
