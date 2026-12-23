import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/auth-context';
import { ChatProvider } from './context/ChatContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ChatLayout } from './components/chat/ChatLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ChatHomePage, ConversationPage } from './pages/ChatPages';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Logo } from './components/illustrations';
import { Spinner } from './components/ui';

/** Gate for the real Supabase workspace. Demo mode never goes through this. */
function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.loading) {
    return (
      <div className="paper flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
        <div className="flex items-center gap-2">
          <Logo />
        </div>
        <Spinner className="h-6 w-6" />
        <p className="text-sm font-bold text-plum-500">Opening your corner…</p>
      </div>
    );
  }

  if (!auth.configured) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message:
            'Live accounts need Supabase connected first. Add your project keys to .env, or explore the demo room in the meantime.',
        }}
      />
    );
  }

  if (!auth.user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}`, message: 'Please log in to open your chats.' }}
      />
    );
  }

  return <>{children}</>;
}

/** The real, Supabase-backed workspace at /app. */
function LiveWorkspace() {
  return (
    <ChatProvider mode="live">
      <ChatLayout />
    </ChatProvider>
  );
}

/** Clearly-labelled local demo workspace at /demo (no Supabase calls). */
function DemoWorkspace() {
  return (
    <ChatProvider mode="demo">
      <ChatLayout />
    </ChatProvider>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <LiveWorkspace />
          </RequireAuth>
        }
      >
        <Route index element={<ChatHomePage />} />
        <Route path="c/:conversationId" element={<ConversationPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/demo" element={<DemoWorkspace />}>
        <Route index element={<ChatHomePage />} />
        <Route path="c/:conversationId" element={<ConversationPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Friendly aliases so shared links still land somewhere useful. */}
      <Route path="/chats" element={<Navigate to="/app" replace />} />
      <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ErrorBoundary>
  );
}
