'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = Number(params?.id);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!token) {
      router.replace(`/login?redirect=${encodeURIComponent(`/bookings/${id}`)}`);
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
  }, [router, id]);

  const { data: res, isLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => userEndpoints.bookings.get(id),
    enabled: checked && !isNaN(id) && id > 0,
  });

  const cancelMutation = useMutation({
    mutationFn: () => userEndpoints.bookings.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  const booking = res?.data;
  const canCancel = booking && (booking.status === 'Pending' || booking.status === 'Accepted');

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (isNaN(id) || id < 1) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <UserHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-slate-600 dark:text-slate-400">Invalid booking.</p>
          <Link href="/bookings"><Button variant="outline" className="mt-4">My Bookings</Button></Link>
        </main>
      </div>
    );
  }

  if (isLoading || !booking) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <UserHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            </div>
          ) : (
            <>
              <p className="text-slate-600 dark:text-slate-400">Booking not found.</p>
              <Link href="/bookings"><Button variant="outline" className="mt-4">My Bookings</Button></Link>
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8">
        <Link href="/bookings" className="text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4 inline-block">
          ← My Bookings
        </Link>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <CardTitle>{booking.Service?.title ?? 'Service'}</CardTitle>
            <Badge className={statusColors[booking.status] ?? ''}>{booking.status}</Badge>
          </CardHeader>
          <div className="px-6 pb-6 space-y-2 text-sm">
            <p><span className="text-slate-500 dark:text-slate-400">Date:</span> {booking.bookingDate}</p>
            <p><span className="text-slate-500 dark:text-slate-400">Time:</span> {String(booking.bookingTime).slice(0, 5)}</p>
            <p><span className="text-slate-500 dark:text-slate-400">Total:</span> ₹{Number(booking.totalPrice).toFixed(2)}</p>
            <p><span className="text-slate-500 dark:text-slate-400">Payment:</span> {booking.paymentStatus}</p>
            {booking.ProviderProfile?.User && (
              <p><span className="text-slate-500 dark:text-slate-400">Provider:</span> {booking.ProviderProfile.User.name}</p>
            )}
            {booking.notes && (
              <p><span className="text-slate-500 dark:text-slate-400">Notes:</span> {booking.notes}</p>
            )}
          </div>
          {canCancel && (
            <div className="px-6 pb-6">
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/30"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? 'Cancelling...' : 'Cancel booking'}
              </Button>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}