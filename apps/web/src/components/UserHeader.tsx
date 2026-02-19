'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

export default function UserHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    try {
      const u = raw ? JSON.parse(raw) : null;
      setUser(u);
    } catch {
      setUser(null);
    }
    setChecked(true);
  }, [pathname]);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.replace('/');
  }

  const isUser = user?.role?.toLowerCase() === 'user';

  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href={isUser ? '/dashboard' : '/'} className="text-xl font-bold text-slate-900 dark:text-white">
          OnDemand
        </Link>
        <nav className="flex items-center gap-2">
          {checked && isUser && (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className={pathname === '/dashboard' ? 'bg-slate-100 dark:bg-slate-800' : ''}>
                  Dashboard
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="ghost" size="sm" className={pathname?.startsWith('/services') ? 'bg-slate-100 dark:bg-slate-800' : ''}>
                  Services
                </Button>
              </Link>
              <Link href="/bookings">
                <Button variant="ghost" size="sm" className={pathname?.startsWith('/bookings') ? 'bg-slate-100 dark:bg-slate-800' : ''}>
                  My Bookings
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="sm" className={pathname === '/profile' ? 'bg-slate-100 dark:bg-slate-800' : ''}>
                  Profile
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                Sign out
              </Button>
            </>
          )}
          {checked && !isUser && (
            <>
              <Link href="/services">
                <Button variant="ghost" size="sm">Browse</Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
