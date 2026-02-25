'use client';

/**
 * /auth/callback – Landing page after Google OAuth redirect.
 * The backend sets auth cookies and redirects here.
 * AuthContext automatically calls /me on mount; we just wait for it
 * to finish initialising and then navigate accordingly.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function AuthCallbackPage() {
  const { isInitialising, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isInitialising) return; // still loading — wait

    if (isAuthenticated) {
      router.replace('/dashboard');
    } else {
      router.replace('/login?error=oauth_failed');
    }
  }, [isInitialising, isAuthenticated, router]);

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-brand-500 animate-pulse" />
        <p className="text-ink-secondary text-sm">Signing you in…</p>
      </div>
    </main>
  );
}
