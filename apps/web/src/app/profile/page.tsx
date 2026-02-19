'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userEndpoints } from '@/lib/userApi';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardFooter, Alert } from '@/components/ui';
import UserHeader from '@/components/UserHeader';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  phone: z.string().optional(),
  profileImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  password: z.string().min(6, 'At least 6 characters').optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [checked, setChecked] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (!token) {
      router.replace(`/login?redirect=${encodeURIComponent('/profile')}`);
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
  }, [router]);

  const { data: res } = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: () => userEndpoints.profile.get(),
    enabled: checked,
  });

  const profile = res?.data;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: profile?.name ?? '',
      email: profile?.email ?? '',
      phone: profile?.phone ?? '',
      profileImage: profile?.profileImage ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        email: profile.email,
        phone: profile.phone ?? '',
        profileImage: profile.profileImage ?? '',
        password: '',
      });
    }
  }, [profile, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      userEndpoints.profile.update({
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        profileImage: data.profileImage || undefined,
        password: data.password || undefined,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      if (typeof window !== 'undefined' && data.data) {
        const existing = localStorage.getItem('user');
        const user = existing ? JSON.parse(existing) : {};
        localStorage.setItem('user', JSON.stringify({ ...user, name: data.data.name, email: data.data.email }));
      }
      setSubmitError(null);
      reset((prev) => ({ ...prev, password: '' }));
    },
    onError: (err: { message?: string }) => {
      setSubmitError(err.message ?? 'Update failed');
    },
  });

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Profile</h1>

        {profile?.profileImage && (
          <div className="mb-6">
            <img
              src={profile.profileImage.startsWith('http') ? profile.profileImage : `${API_BASE.replace(/\/$/, '')}${profile.profileImage}`}
              alt=""
              className="w-24 h-24 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700"
            />
          </div>
        )}

        <Card>
          <form
            onSubmit={handleSubmit((data) => {
              setSubmitError(null);
              updateMutation.mutate(data);
            })}
          >
            <CardHeader>
              <CardTitle>Edit profile</CardTitle>
              <CardDescription>Update your name, email, phone and optional password.</CardDescription>
            </CardHeader>
            <div className="px-6 space-y-4">
              {submitError && <Alert variant="error">{submitError}</Alert>}
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
                <Input {...register('name')} className="mt-1" />
                {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                <Input type="email" {...register('email')} className="mt-1" />
                {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</label>
                <Input {...register('phone')} className="mt-1" placeholder="Optional" />
                {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Profile image URL</label>
                <Input {...register('profileImage')} className="mt-1" placeholder="https://..." />
                {errors.profileImage && <p className="text-sm text-red-600 mt-1">{errors.profileImage.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">New password (leave blank to keep)</label>
                <Input type="password" {...register('password')} className="mt-1" placeholder="••••••••" />
                {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
              </div>
            </div>
            <CardFooter className="pt-6">
              <Button type="submit" disabled={isSubmitting || updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving...' : 'Save changes'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  );
}