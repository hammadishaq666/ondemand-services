'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { userEndpoints, publicApi, type PublicService, type Category } from '@/lib/userApi';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, Badge } from '@/components/ui';
import UserHeader from '@/components/UserHeader';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const PER_PAGE = 12;

function imageUrl(url: string) {
  if (!url) return null;
  return url.startsWith('http') ? url : `${API_BASE.replace(/\/$/, '')}${url}`;
}

function ServiceCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden animate-pulse">
      <div className="aspect-video bg-slate-200 dark:bg-slate-700" />
      <CardHeader className="space-y-2">
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
      </CardHeader>
    </Card>
  );
}

function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (p: number) => void;
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const pageNumbers: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push('ellipsis');
    const from = Math.max(2, page - 1);
    const to = Math.min(totalPages - 1, page + 1);
    for (let i = from; i <= to; i++) {
      if (!pageNumbers.includes(i)) pageNumbers.push(i);
    }
    if (page < totalPages - 2) pageNumbers.push('ellipsis');
    if (totalPages > 1) pageNumbers.push(totalPages);
  }

  return (
    <nav
      className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 border-t border-slate-200 dark:border-slate-700 mt-8"
      aria-label="Pagination"
    >
      <p className="text-sm text-slate-600 dark:text-slate-400 order-2 sm:order-1">
        Showing <span className="font-medium text-slate-900 dark:text-white">{start}</span>
        –<span className="font-medium text-slate-900 dark:text-white">{end}</span> of{' '}
        <span className="font-medium text-slate-900 dark:text-white">{total}</span> services
      </p>
      <div className="flex items-center gap-1 order-1 sm:order-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="min-w-[2.25rem]"
        >
          ←
        </Button>
        <div className="flex items-center gap-0.5 mx-1">
          {pageNumbers.map((n, i) =>
            n === 'ellipsis' ? (
              <span key={`e-${i}`} className="px-2 text-slate-400 dark:text-slate-500" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => onPageChange(n)}
                aria-label={`Page ${n}`}
                aria-current={page === n ? 'page' : undefined}
                className={`min-w-[2.25rem] h-9 rounded-lg text-sm font-medium transition-colors ${
                  page === n
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600'
                }`}
              >
                {n}
              </button>
            )
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="min-w-[2.25rem]"
        >
          →
        </Button>
      </div>
    </nav>
  );
}

export default function ServicesPage() {
  const [categoryId, setCategoryId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPage(1);
  }, [categoryId, search]);

  useEffect(() => {
    if (page > 1 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [page]);

  const { data: servicesRes, isLoading } = useQuery({
    queryKey: ['services', categoryId || undefined, search || undefined, page],
    queryFn: () =>
      userEndpoints.services.list({
        categoryId: categoryId ? parseInt(categoryId, 10) : undefined,
        search: search || undefined,
        page,
        limit: PER_PAGE,
      }),
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: () => publicApi<Category[]>('/categories'),
  });

  const items = servicesRes?.data?.items ?? [];
  const total = servicesRes?.data?.total ?? 0;
  const totalPages = servicesRes?.data?.totalPages ?? 1;
  const categories = categoriesRes?.data ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Browse services</h1>
          <p className="text-slate-600 dark:text-slate-400">Find and book a service that fits your schedule.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" aria-hidden>
              🔍
            </span>
            <Input
              placeholder="Search by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search services"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white min-w-[200px] focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PER_PAGE }).map((_, i) => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <p className="text-slate-600 dark:text-slate-400 text-lg">No services found.</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
              Try a different search or category.
            </p>
          </div>
        ) : (
          <>
            <div ref={resultsRef} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s: PublicService) => (
                <Link
                  key={s.id}
                  href={`/services/${s.id}`}
                  className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-xl"
                >
                  <Card className="h-full overflow-hidden border border-slate-200 dark:border-slate-700 transition-all duration-200 group-hover:shadow-lg group-hover:border-primary-200 dark:group-hover:border-primary-800 group-hover:-translate-y-0.5">
                    <div className="aspect-video bg-slate-200 dark:bg-slate-700 relative overflow-hidden">
                      {s.ServiceImages?.[0] ? (
                        <img
                          src={imageUrl(s.ServiceImages[0].imageUrl) ?? ''}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">No image</div>
                      )}
                      {s.Category && (
                        <Badge className="absolute top-3 left-3 shadow-sm">{s.Category.name}</Badge>
                      )}
                    </div>
                    <CardHeader className="space-y-1.5">
                      <CardTitle className="line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {s.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-sm">{s.description}</CardDescription>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white pt-1">
                        ₹{Number(s.price).toFixed(2)} · {s.durationMinutes} min
                      </p>
                      {s.ProviderProfile?.User && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {s.ProviderProfile.User.name}
                          {s.ProviderProfile.rating != null && ` · ${Number(s.ProviderProfile.rating).toFixed(1)} ★`}
                        </p>
                      )}
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={PER_PAGE}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
