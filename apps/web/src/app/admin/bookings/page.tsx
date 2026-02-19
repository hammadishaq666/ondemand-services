'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminEndpoints, type AdminBooking } from '@/lib/adminApi';
import { Card, CardHeader, CardTitle, CardDescription, Button } from '@/components/ui';

const statusColors: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Accepted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Completed: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  Cancelled: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400',
};

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'bookings', statusFilter || undefined, page],
    queryFn: () =>
      adminEndpoints.bookings({
        status: statusFilter || undefined,
        page,
        limit: 20,
      }),
  });

  const result = data?.data;
  const bookings = result?.items ?? [];
  const totalPages = result?.totalPages ?? 0;
  const total = result?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Bookings</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          View all bookings across the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter by status</CardDescription>
        </CardHeader>
        <div className="flex flex-wrap items-center gap-4 px-6 pb-6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <Button onClick={() => setPage(1)}>Apply</Button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All bookings ({total})</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto px-6 pb-6">
          {isLoading ? (
            <p className="py-8 text-center text-slate-500">Loading...</p>
          ) : bookings.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No bookings found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-600">
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Date & Time</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Customer</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Service</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Provider</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Amount</th>
                  <th className="py-3 font-medium text-slate-700 dark:text-slate-300">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: AdminBooking) => (
                  <tr key={b.id} className="border-b border-slate-100 dark:border-slate-700">
                    <td className="py-3 pr-4">
                      {b.bookingDate} · {String(b.bookingTime).slice(0, 5)}
                    </td>
                    <td className="py-3 pr-4">
                      {b.User?.name ?? '—'}
                      <br />
                      <span className="text-xs text-slate-500">{b.User?.email ?? '—'}</span>
                    </td>
                    <td className="py-3 pr-4">{b.Service?.title ?? '—'}</td>
                    <td className="py-3 pr-4">
                      {b.ProviderProfile?.User?.name ?? '—'}
                      <br />
                      <span className="text-xs text-slate-500">{b.ProviderProfile?.User?.email ?? '—'}</span>
                    </td>
                    <td className="py-3 pr-4">₹{Number(b.totalPrice).toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[b.status] ?? ''}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
