'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { adminEndpoints } from '@/lib/adminApi';
import { Card, CardHeader, CardTitle, Button } from '@/components/ui';

export default function AdminDashboardPage() {
  const { data: statsData } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminEndpoints.dashboard(),
  });

  const stats = statsData?.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Overview of users, services, and bookings
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="border-slate-200 dark:border-slate-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Users
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {stats?.totalUsers ?? '—'}
          </p>
          <Link href="/admin/users" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">Manage users</Button>
          </Link>
        </Card>

        <Card className="border-slate-200 dark:border-slate-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Providers
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {stats?.totalProviders ?? '—'}
          </p>
          <Link href="/admin/users?role=provider" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">View providers</Button>
          </Link>
        </Card>

        <Card className="border-slate-200 dark:border-slate-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Services
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {stats?.totalServices ?? '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {stats?.activeServices ?? 0} active
          </p>
          <Link href="/admin/services" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">Manage services</Button>
          </Link>
        </Card>

        <Card className="border-slate-200 dark:border-slate-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Bookings
            </CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {stats?.totalBookings ?? '—'}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {stats?.pendingBookings ?? 0} pending
          </p>
          <Link href="/admin/bookings" className="mt-3 inline-block">
            <Button variant="ghost" size="sm">View bookings</Button>
          </Link>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/users">
            <Button>View all users</Button>
          </Link>
          <Link href="/admin/services">
            <Button variant="outline">View all services</Button>
          </Link>
          <Link href="/admin/bookings">
            <Button variant="outline">View all bookings</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
