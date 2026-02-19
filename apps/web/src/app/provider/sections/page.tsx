'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { providerEndpoints, type ServiceSection } from '@/lib/providerApi';
import { Button, Input, Card, CardHeader, CardTitle, Alert } from '@/components/ui';

export default function ProviderSectionsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ServiceSection | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const { data: sectionsRes, isLoading } = useQuery({
    queryKey: ['provider', 'sections'],
    queryFn: () => providerEndpoints.sections.list(),
  });
  const createMutation = useMutation({
    mutationFn: (data: { title: string; description?: string }) => providerEndpoints.sections.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'sections'] });
      setShowForm(false);
      setTitle('');
      setDescription('');
      setFormError(null);
    },
    onError: (err: { message?: string }) => setFormError(err.message ?? 'Failed to create'),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: object }) => providerEndpoints.sections.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'sections'] });
      setEditing(null);
      setTitle('');
      setDescription('');
      setFormError(null);
    },
    onError: (err: { message?: string }) => setFormError(err.message ?? 'Failed to update'),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => providerEndpoints.sections.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['provider', 'sections'] }),
  });

  const sections = sectionsRes?.data ?? [];

  function openEdit(s: ServiceSection) {
    setEditing(s);
    setTitle(s.title);
    setDescription(s.description ?? '');
    setFormError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const t = title.trim();
    if (!t) {
      setFormError('Title is required');
      return;
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: { title: t, description: description.trim() || undefined } });
    } else {
      createMutation.mutate({ title: t, description: description.trim() || undefined });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sections</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Group your services (e.g. Cleaning, Plumbing)</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditing(null); setTitle(''); setDescription(''); }}>
          Add section
        </Button>
      </div>

      {(showForm || editing) && (
        <Card>
          <CardHeader>
            <CardTitle>{editing ? 'Edit section' : 'New section'}</CardTitle>
          </CardHeader>
          <form onSubmit={submit} className="space-y-4">
            {formError && <Alert variant="error">{formError}</Alert>}
            <Input
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Home Cleaning"
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800"
                placeholder="Brief description"
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editing ? 'Update' : 'Create'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => { setShowForm(false); setEditing(null); setTitle(''); setDescription(''); }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      ) : sections.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">
            No sections yet. Sections help you organize services (e.g. &quot;Cleaning Services&quot;, &quot;Plumbing&quot;).
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Card key={s.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{s.title}</CardTitle>
                {s.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{s.description}</p>
                )}
              </CardHeader>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(s)}>Edit</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.confirm('Delete this section?')) {
                      deleteMutation.mutate(s.id);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
