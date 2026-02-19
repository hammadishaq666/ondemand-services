'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { userEndpoints, type UserBooking, type BookingStatus } from '@/lib/userApi';
import { Button, Card, CardHeader, CardTitle, Badge } from '@/components/ui';
import UserHeader from '@/components/UserHeader';

const statusColors: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Accepted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Completed: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  Cancelled: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400',
};

function BookingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusFilter = (searchParams.get('status') as BookingStatus) || undefined;
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!token) {
      router.replace(`/login?redirect=${encodeURIComponent('/bookings')}`);
      return;
    }
    try {
      const u = raw ? JSON.parse(raw) : null;
      if (u?.role?.toLowerCase() !== 'user') {
        router.replace('/');
        return;
      }
    } catch {
      router.replace('/login');
    }
    setChecked(true);
  }, [router]);

  const { data: res, isLoading } = useQuery({
    queryKey: ['bookings', statusFilter],
    queryFn: () => userEndpoints.bookings.list(statusFilter),
    enabled: checked,
  });

  const bookings = res?.data ?? [];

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
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">My Bookings</h1>

        <div className="flex flex-wrap gap-2 mb-6">
          <Link href="/bookings">
            <Button variant={!statusFilter ? 'primary' : 'outline'} size="sm">All</Button>
          </Link>
          {(['Pending', 'Accepted', 'Completed', 'Cancelled'] as BookingStatus[]).map((s) => (
            <Link key={s} href={`/bookings?status=${s}`}>
              <Button variant={statusFilter === s ? 'primary' : 'outline'} size="sm">{s}</Button>
            </Link>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No bookings</CardTitle>
              <p className="text-slate-600 dark:text-slate-400">Book a service from the services page.</p>
              <Link href="/services"><Button className="mt-4">Browse services</Button></Link>
            </CardHeader>
          </Card>
        ) : (
          <ul className="space-y-4">
            {bookings.map((b: UserBooking) => (
              <li key={b.id}>
                <Link href={`/bookings/${b.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-lg">{b.Service?.title ?? 'Service'}</CardTitle>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {b.bookingDate} at {String(b.bookingTime).slice(0, 5)} · ₹{Number(b.totalPrice).toFixed(2)}
                        </p>
                        {b.ProviderProfile?.User && (
                          <p className="text-xs text-slate-500 dark:text-slate-500 mt-0.5">
                            {b.ProviderProfile.User.name}
                          </p>
                        )}
                      </div>
                      <Badge className={statusColors[b.status] ?? ''}>{b.status}</Badge>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      }
    >
      <BookingsContent />
    </Suspense>
  );
}