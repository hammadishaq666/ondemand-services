'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { providerEndpoints } from '@/lib/providerApi';
import { Card, CardHeader, CardTitle, Button } from '@/components/ui';

export default function ProviderDashboardPage() {
  const { data: profileData } = useQuery({
    queryKey: ['provider', 'profile'],
    queryFn: () => providerEndpoints.profile.get(),
  });
  const { data: servicesData } = useQuery({
    queryKey: ['provider', 'services'],
    queryFn: () => providerEndpoints.services.list(),
  });
  const { data: bookingsData } = useQuery({
    queryKey: ['provider', 'bookings'],
    queryFn: () => providerEndpoints.bookings.list(),
  });

  const services = servicesData?.data ?? [];
  const bookings = bookingsData?.data ?? [];
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const profile = profileData?.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Overview of your services and bookings
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary-700 dark:text-primary-300">
              Total Services
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
            {services.length}
          </p>
          <Link href="/provider/services" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">Manage services</Button>
          </Link>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Total Bookings
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {bookings.length}
          </p>
          <Link href="/provider/bookings" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">View bookings</Button>
          </Link>
        </Card>

        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Pending Requests
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
            {pendingCount}
          </p>
          <Link href="/provider/bookings?status=Pending" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">Review</Button>
          </Link>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Rating
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {profile ? Number(profile.rating).toFixed(1) : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {profile?.totalReviews ?? 0} reviews
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <div className="flex flex-wrap gap-3">
            <Link href="/provider/services?add=1">
              <Button>Add service</Button>
            </Link>
            <Link href="/provider/availability">
              <Button variant="outline">Set availability</Button>
            </Link>
            <Link href="/provider/bookings">
              <Button variant="outline">View all bookings</Button>
            </Link>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent bookings</CardTitle>
          </CardHeader>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No bookings yet.</p>
          ) : (
            <ul className="space-y-2">
              {bookings.slice(0, 5).map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-600"
                >
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {b.Service?.title ?? 'Service'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {b.bookingDate} · {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
