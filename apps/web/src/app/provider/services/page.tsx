'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { providerEndpoints, type Service, type Category } from '@/lib/providerApi';
import { Button, Input, Card, CardHeader, CardTitle, Alert, Select, Badge } from '@/components/ui';

export default function ProviderServicesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    durationValue: '60',
    durationUnit: 'minutes' as 'minutes' | 'hours',
    categoryId: '',
    sectionId: '',
    imageUrls: '' as string,
  });
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { data: servicesRes, isLoading: loadingServices } = useQuery({
    queryKey: ['provider', 'services'],
    queryFn: () => providerEndpoints.services.list(),
  });
  const { data: categoriesRes, isLoading: loadingCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => providerEndpoints.categories(),
  });
  const { data: sectionsRes } = useQuery({
    queryKey: ['provider', 'sections'],
    queryFn: () => providerEndpoints.sections.list(),
  });

  const createMutation = useMutation({
    mutationFn: (body: object) => providerEndpoints.services.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'services'] });
      setShowForm(false);
      resetForm();
    },
    onError: (err: { message?: string }) => {
      setFormError(err.message ?? 'Failed to create service');
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: object }) => providerEndpoints.services.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'services'] });
      setEditing(null);
      resetForm();
    },
    onError: (err: { message?: string }) => {
      setFormError(err.message ?? 'Failed to update service');
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => providerEndpoints.services.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['provider', 'services'] }),
  });

  const services = servicesRes?.data ?? [];
  const categoriesRaw = categoriesRes?.data;
  const categories = Array.isArray(categoriesRaw) ? categoriesRaw : [];
  const sections = sectionsRes?.data ?? [];

  function resetForm() {
    setForm({
      title: '',
      description: '',
      price: '',
      durationValue: '60',
      durationUnit: 'minutes',
      categoryId: '',
      sectionId: '',
      imageUrls: '',
    });
    setUploadedImageUrls([]);
    setFormError(null);
    setUploadError(null);
  }

  function openEdit(s: Service) {
    setEditing(s);
    const mins = s.durationMinutes ?? 60;
    const isHours = mins >= 60 && mins % 60 === 0;
    setForm({
      title: s.title,
      description: s.description,
      price: String(s.price),
      durationValue: isHours ? String(mins / 60) : String(mins),
      durationUnit: isHours ? 'hours' : 'minutes',
      categoryId: String(s.categoryId),
      sectionId: s.sectionId ? String(s.sectionId) : '',
      imageUrls: '',
    });
    setUploadedImageUrls((s.ServiceImages ?? []).map((i) => i.imageUrl));
    setFormError(null);
    setUploadError(null);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploadError(null);
    setUploadingImages(true);
    try {
      const res = await providerEndpoints.uploadImages(Array.from(files));
      if (res.data?.urls?.length) {
        setUploadedImageUrls((prev) => [...prev, ...res.data!.urls]);
      }
    } catch (err: unknown) {
      setUploadError((err as { message?: string }).message ?? 'Upload failed');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  }

  function removeImageUrl(url: string) {
    setUploadedImageUrls((prev) => prev.filter((u) => u !== url));
    setForm((f) => ({
      ...f,
      imageUrls: f.imageUrls
        .split(/[\n,]/)
        .map((u) => u.trim())
        .filter((u) => u && u !== url)
        .join('\n'),
    }));
  }

  const allImageUrls = [...uploadedImageUrls, ...form.imageUrls.split(/[\n,]/).map((u) => u.trim()).filter(Boolean)];

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const pastedUrls = form.imageUrls
      .split(/[\n,]/)
      .map((u) => u.trim())
      .filter(Boolean);
    const imageUrls = [...uploadedImageUrls, ...pastedUrls];
    const rawVal = parseInt(form.durationValue, 10) || 1;
    const durationMinutes = form.durationUnit === 'hours' ? rawVal * 60 : rawVal;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: parseFloat(form.price) || 0,
      durationMinutes: Math.max(1, durationMinutes),
      categoryId: parseInt(form.categoryId, 10) || 0,
      sectionId: form.sectionId ? parseInt(form.sectionId, 10) : null,
      imageUrls,
    };
    if (!payload.title || !payload.description || !payload.categoryId) {
      setFormError('Title, description and category are required.');
      return;
    }
    if (editing) {
      updateMutation.mutate({
        id: editing.id,
        data: { ...payload, isActive: editing.isActive },
      });
    } else {
      createMutation.mutate(payload);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Services</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Create and manage your service offerings</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditing(null); resetForm(); }}>
          Add service
        </Button>
      </div>

      {(showForm || editing) && (
        <Card>
          <CardHeader>
            <CardTitle>{editing ? 'Edit service' : 'New service'}</CardTitle>
          </CardHeader>
          <form onSubmit={submitForm} className="space-y-4">
            {formError && <Alert variant="error">{formError}</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Home Cleaning"
                required
              />
              <div>
                <Select
                  label="Category"
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder={loadingCategories ? 'Loading…' : 'Select category'}
                  required
                />
                {!loadingCategories && categories.length === 0 && (
                  <p className="mt-1.5 text-sm text-amber-600 dark:text-amber-400">
                    No categories yet. Refresh the page — they are created automatically on first load.
                  </p>
                )}
              </div>
            </div>
            <Input
              label="Description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe your service"
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="0.00"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Duration"
                  type="number"
                  min="1"
                  value={form.durationValue}
                  onChange={(e) => setForm((f) => ({ ...f, durationValue: e.target.value }))}
                  placeholder={form.durationUnit === 'hours' ? 'e.g. 2' : 'e.g. 60'}
                />
                <div className="pt-8">
                  <Select
                    label=" "
                    value={form.durationUnit}
                    onChange={(e) => setForm((f) => ({ ...f, durationUnit: e.target.value as 'minutes' | 'hours' }))}
                    options={[
                      { value: 'minutes', label: 'Minutes' },
                      { value: 'hours', label: 'Hours' },
                    ]}
                  />
                </div>
              </div>
            </div>
            <Select
              label="Section (optional)"
              value={form.sectionId}
              onChange={(e) => setForm((f) => ({ ...f, sectionId: e.target.value }))}
              options={sections.map((s) => ({ value: s.id, label: s.title }))}
              placeholder="None"
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Service images
              </label>
              <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                Upload images (JPEG, PNG, GIF, WebP, max 5MB each) or paste URLs below.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploadingImages}
                  />
                  <span className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                    {uploadingImages ? 'Uploading…' : 'Choose files'}
                  </span>
                </label>
              </div>
              {uploadError && <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{uploadError}</p>}
              {allImageUrls.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {allImageUrls.map((url) => (
                    <div key={url} className="relative inline-block">
                      <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImageUrl(url)}
                        className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white"
                        aria-label="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className="mt-3 block text-xs text-slate-500 dark:text-slate-400">
                Or paste image URLs (one per line or comma-separated)
              </label>
              <textarea
                value={form.imageUrls}
                onChange={(e) => setForm((f) => ({ ...f, imageUrls: e.target.value }))}
                rows={2}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800"
                placeholder="https://..."
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editing ? 'Update' : 'Create'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => { setShowForm(false); setEditing(null); resetForm(); }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loadingServices ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      ) : services.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">
            No services yet. Add your first service above.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Card key={s.id} padding="none" className="overflow-hidden">
              <div className="aspect-video bg-slate-200 dark:bg-slate-700">
                {s.ServiceImages?.[0] ? (
                  <img
                    src={s.ServiceImages[0].imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">No image</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                  <Badge variant={s.isActive ? 'success' : 'default'}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                  {s.description}
                </p>
                <p className="mt-2 text-sm font-medium text-primary-600 dark:text-primary-400">
                  ${Number(s.price).toFixed(2)} ·{' '}
                  {s.durationMinutes >= 60 && s.durationMinutes % 60 === 0
                    ? `${s.durationMinutes / 60} hr`
                    : `${s.durationMinutes} min`}
                </p>
                {s.Category && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.Category.name}</p>
                )}
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (typeof window !== 'undefined' && window.confirm('Delete this service?')) {
                        deleteMutation.mutate(s.id);
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
