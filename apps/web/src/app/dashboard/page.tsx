'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { userEndpoints, type UserBooking } from '@/lib/userApi';
import { Button, Card, CardHeader, CardTitle, CardDescription, Badge } from '@/components/ui';
import UserHeader from '@/components/UserHeader';

const statusColors: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Accepted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Completed: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  Cancelled: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400',
};

export default function UserDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!token) {
      router.replace(`/login?redirect=${encodeURIComponent('/dashboard')}`);
      return;
    }
    try {
      const u = raw ? JSON.parse(raw) : null;
      if (u?.role?.toLowerCase() !== 'user') {
        router.replace('/');
        return;
      }
      setUser(u);
    } catch {
      router.replace('/login');
    }
    setChecked(true);
  }, [router]);

  const { data: bookingsRes } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => userEndpoints.bookings.list(),
    enabled: checked,
  });

  const bookings = bookingsRes?.data ?? [];
  const recentBookings = bookings.slice(0, 5);
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Browse services and manage your bookings
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          <Link href="/services">
            <Card className="h-full border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-950/20 hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-primary-700 dark:text-primary-300">Browse & book</CardTitle>
                <CardDescription>Find a service, pick date & time, and book in one place.</CardDescription>
                <Button className="mt-3 w-fit">Browse services</Button>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/bookings">
            <Card className="h-full hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-slate-700 dark:text-slate-300">My Bookings</CardTitle>
                <CardDescription>{bookings.length} total booking{bookings.length !== 1 ? 's' : ''}</CardDescription>
                <Button variant="outline" className="mt-3 w-fit">View all</Button>
              </CardHeader>
            </Card>
          </Link>
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
            <CardHeader>
              <CardTitle className="text-amber-700 dark:text-amber-300">Pending</CardTitle>
              <CardDescription>Awaiting provider confirmation</CardDescription>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingCount}</p>
              {pendingCount > 0 && (
                <Link href="/bookings?status=Pending">
                  <Button variant="ghost" size="sm" className="mt-2">View pending</Button>
                </Link>
              )}
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent bookings</CardTitle>
            <CardDescription>Your latest bookings. Open any to see details or cancel.</CardDescription>
          </CardHeader>
          <div className="px-6 pb-6">
            {recentBookings.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No bookings yet. Browse services to book your first.</p>
            ) : (
              <ul className="space-y-3">
                {recentBookings.map((b: UserBooking) => (
                  <li key={b.id}>
                    <Link href={`/bookings/${b.id}`}>
                      <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <div>
                          <span className="font-medium text-slate-900 dark:text-white">{b.Service?.title ?? 'Service'}</span>
                          <span className="text-slate-500 dark:text-slate-400 text-sm ml-2">
                            {b.bookingDate} · {String(b.bookingTime).slice(0, 5)}
                          </span>
                        </div>
                        <Badge className={statusColors[b.status] ?? ''}>{b.status}</Badge>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {bookings.length > 0 && (
              <Link href="/bookings" className="inline-block mt-4">
                <Button variant="outline" size="sm">View all bookings</Button>
              </Link>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
