'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminEndpoints, type AdminService } from '@/lib/adminApi';
import { Card, CardHeader, CardTitle, CardDescription, Button, Input } from '@/components/ui';

export default function AdminServicesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'services', activeFilter, search, page],
    queryFn: () =>
      adminEndpoints.services({
        isActive: activeFilter === 'all' ? undefined : activeFilter === 'active',
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      adminEndpoints.updateService(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminEndpoints.deleteService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const result = data?.data;
  const services = result?.items ?? [];
  const totalPages = result?.totalPages ?? 0;
  const total = result?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Services</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          View and manage all services across providers
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Search by title or filter by status</CardDescription>
        </CardHeader>
        <div className="flex flex-wrap items-center gap-4 px-6 pb-6">
          <Input
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <Button onClick={() => setPage(1)}>Apply</Button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All services ({total})</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto px-6 pb-6">
          {isLoading ? (
            <p className="py-8 text-center text-slate-500">Loading...</p>
          ) : services.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No services found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-600">
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Title</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Provider</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Category</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Price</th>
                  <th className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-300">Status</th>
                  <th className="py-3 font-medium text-slate-700 dark:text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s: AdminService) => (
                  <tr key={s.id} className="border-b border-slate-100 dark:border-slate-700">
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{s.title}</td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                      {s.ProviderProfile?.User?.name ?? '—'} ({s.ProviderProfile?.User?.email ?? '—'})
                    </td>
                    <td className="py-3 pr-4">{s.Category?.name ?? '—'}</td>
                    <td className="py-3 pr-4">₹{Number(s.price).toFixed(2)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          s.isActive
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={updateMutation.isPending}
                          onClick={() =>
                            updateMutation.mutate({ id: s.id, isActive: !s.isActive })
                          }
                        >
                          {s.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                          disabled={deleteMutation.isPending}
                          onClick={() => {
                            if (typeof window !== 'undefined' && window.confirm('Delete this service? This cannot be undone.')) {
                              deleteMutation.mutate(s.id);
                            }
                          }}
                        >
                          Delete
                        </Button>
                      </div>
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
