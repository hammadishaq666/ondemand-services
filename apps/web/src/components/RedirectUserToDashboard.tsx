'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HomeContent } from '@/components/HomeContent';

/**
 * Renders the home hero and CTAs. If the visitor is logged in as a user, redirects to /dashboard.
 */
export function HomeOrRedirect() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (token && raw) {
      try {
        const u = JSON.parse(raw);
        if (u?.role?.toLowerCase() === 'user') {
          router.replace('/dashboard');
          return;
        }
      } catch {
        // ignore
      }
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Services when you need them
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Book as a user or offer your skills as a provider. One place for all on-demand services.
        </p>
        <HomeContent />
      </div>
    </>
  );
}
