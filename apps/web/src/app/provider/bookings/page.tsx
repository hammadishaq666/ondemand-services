'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { providerEndpoints } from '@/lib/providerApi';
import { Card, Badge, Button, Alert } from '@/components/ui';

const STATUS_VARIANT: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
  Pending: 'warning',
  Accepted: 'info',
  Rejected: 'error',
  Completed: 'success',
  Cancelled: 'default',
};

export default function ProviderBookingsPage() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get('status') ?? '';
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { data: bookingsRes, isLoading } = useQuery({
    queryKey: ['provider', 'bookings', statusFilter],
    queryFn: () => providerEndpoints.bookings.list(statusFilter || undefined),
  });
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      providerEndpoints.bookings.updateStatus(id, status),
    onSuccess: (_, v) => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'bookings'] });
      queryClient.invalidateQueries({ queryKey: ['provider', 'dashboard'] });
      setMessage({ type: 'success', text: `Booking ${v.status.toLowerCase()}.` });
    },
    onError: (err: { message?: string }) => setMessage({ type: 'error', text: err.message ?? 'Failed' }),
  });

  const bookings = bookingsRes?.data ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Bookings</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          View and manage booking requests
        </p>
      </div>

      {message && (
        <Alert variant={message.type === 'error' ? 'error' : 'success'}>{message.text}</Alert>
      )}

      <div className="flex flex-wrap gap-2">
        {['', 'Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'].map((s) => (
          <a
            key={s || 'all'}
            href={s ? `/provider/bookings?status=${s}` : '/provider/bookings'}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              (s || '') === statusFilter
                ? 'bg-primary-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500'
            }`}
          >
            {s || 'All'}
          </a>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">No bookings found.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {b.Service?.title ?? 'Service'}
                  </h3>
                  <Badge variant={STATUS_VARIANT[b.status] ?? 'default'}>{b.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {b.User?.name ?? 'Customer'} · {b.User?.email}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {b.bookingDate} at {typeof b.bookingTime === 'string' ? b.bookingTime.slice(0, 5) : b.bookingTime} · $
                  {Number(b.totalPrice).toFixed(2)}
                </p>
                {b.notes && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 italic">&quot;{b.notes}&quot;</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {b.status === 'Pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: b.id, status: 'Accepted' })}
                      loading={updateStatusMutation.isPending}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatusMutation.mutate({ id: b.id, status: 'Rejected' })}
                      loading={updateStatusMutation.isPending}
                    >
                      Reject
                    </Button>
                  </>
                )}
                {b.status === 'Accepted' && (
                  <Button
                    size="sm"
                    onClick={() => updateStatusMutation.mutate({ id: b.id, status: 'Completed' })}
                    loading={updateStatusMutation.isPending}
                  >
                    Mark completed
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
