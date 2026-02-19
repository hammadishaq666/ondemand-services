'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardFooter, Alert } from '@/components/ui';
import { RoleSelector, type AuthRole } from '@/components/auth/RoleSelector';
import { authApi } from '@/lib/api';

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

export function SignupForm() {
  const [role, setRole] = useState<AuthRole>('user');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data: FormData) {
    setSubmitError(null);
    try {
      const res = await authApi.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role,
      });
      if (res.success && res.data) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(res.data));
        }
        const email = encodeURIComponent(res.data.email);
        const params = new URLSearchParams({ email: res.data.email });
        const err = (res.data as { verificationEmailError?: string }).verificationEmailError;
        if (err) params.set('emailError', err);
        window.location.href = `/verify-email?${params.toString()}`;
      }
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: Record<string, string[]> };
      setSubmitError(e.message || (e.errors ? 'Validation failed' : 'Sign up failed. Please try again.'));
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Choose your role and fill in your details.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {submitError && (
          <Alert variant="error" title="Error">
            {submitError}
          </Alert>
        )}
        <RoleSelector value={role} onChange={setRole} />
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          hint="Minimum 6 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <CardFooter className="flex-col items-stretch gap-3 sm:flex-row">
          <Button type="submit" fullWidth loading={isSubmitting} size="lg">
            Sign up
          </Button>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
