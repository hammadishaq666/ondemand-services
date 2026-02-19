'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { adminEndpoints, type AdminUser } from '@/lib/adminApi';
import { Card, CardHeader, CardTitle, CardDescription, Button, Input } from '@/components/ui';

export default function AdminUsersPage() {
  const searchParams = useSearchParams();
  const roleFromUrl = searchParams.get('role') || '';
  const [role, setRole] = useState(roleFromUrl || '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', role || undefined, search || undefined, page],
    queryFn: () =>
      adminEndpoints.users({
        role: role || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const result = data?.data;
  const users = result?.items ?? [];
  const totalPages = result?.totalPages ?? 0;
  const total = result?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          View and manage all user and provider accounts
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter by role or search by name/email</CardDescription>
        </CardHeader>
        <div className="flex flex-wrap items-center gap-4 px-6 pb-6">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              <option value="">All</option>
              <option value="user">User</option>
              <option value="provider">Provider</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
            <Button onClick={() => setPage(1)}>Search</Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All users ({total})</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto px-6 pb-6">
          {isLoading ? (
            <p className="py-8 text-center text-slate-500">Loading...</p>
          ) : users.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No users found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-600">
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Name</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Email</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Role</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Verified</th>
                  <th className="py-3 font-medium text-slate-700 dark:text-slate-300">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: AdminUser) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-700">
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          u.role === 'admin'
                            ? 'bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-white'
                            : u.role === 'provider'
                            ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/40 dark:text-primary-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-600 dark:text-slate-200'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{u.emailVerified ? 'Yes' : 'No'}</td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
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
