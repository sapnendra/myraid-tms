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
import { AppInitSkeleton } from '@/components/Skeleton';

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

  return <AppInitSkeleton />;
}
