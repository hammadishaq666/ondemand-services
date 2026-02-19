'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

const nav = [
  { href: '/provider/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/provider/services', label: 'My Services', icon: '🔧' },
  { href: '/provider/sections', label: 'Sections', icon: '📁' },
  { href: '/provider/availability', label: 'Availability', icon: '🕐' },
  { href: '/provider/bookings', label: 'Bookings', icon: '📋' },
  { href: '/provider/profile', label: 'Profile', icon: '👤' },
];

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.replace('/login');
      return;
    }
    try {
      const u = raw ? JSON.parse(raw) : null;
      if (u?.role?.toLowerCase() !== 'provider') {
        router.replace('/');
        return;
      }
      setUser(u);
    } catch {
      router.replace('/login');
    } finally {
      setChecked(true);
    }
  }, [router]);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.replace('/login');
  }

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-700">
          <Link href="/provider/dashboard" className="text-lg font-bold text-slate-900 dark:text-white">
            OnDemand Provider
          </Link>
        </div>
        <nav className="flex-1 space-y-0.5 p-3">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <span className="text-lg" aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-3 dark:border-slate-700">
          <p className="truncate px-3 py-1 text-xs text-slate-500 dark:text-slate-400">{user?.name}</p>
          <p className="truncate px-3 py-0.5 text-xs text-slate-400 dark:text-slate-500">Provider</p>
          <Button variant="ghost" size="sm" className="mt-2 w-full justify-start" onClick={logout}>
            Sign out
          </Button>
        </div>
      </aside>
      <main className="flex-1 pl-64">
        <div className="min-h-screen py-8 px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
