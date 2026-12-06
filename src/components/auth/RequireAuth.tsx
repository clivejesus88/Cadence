import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { hasChosenAvatar } from '../../utils/onboarding';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const requestedRoom = /^\/app\/shared\/[a-f0-9]{32}$/.test(location.pathname)
    ? location.pathname
    : null;
  const signInPath = requestedRoom
    ? `/signup?returnTo=${encodeURIComponent(requestedRoom)}`
    : '/';

  if (loading) {
    return (
      <div className="flex w-full min-h-[100dvh] items-center justify-center bg-ink-950">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-ember-400" />
      </div>
    );
  }

  if (!user) return <Navigate to={signInPath} replace />;
  if (!hasChosenAvatar(user.id)) return <Navigate to={signInPath} replace />;

  return <>{children}</>;
}