'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardFooter, Alert } from '@/components/ui';
import { authApi } from '@/lib/api';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

function getDashboardRedirect(role: string, defaultRedirect: string): string {
  const r = role?.toLowerCase();
  if (r === 'provider') return '/provider/dashboard';
  if (r === 'admin') return '/admin';
  return defaultRedirect.startsWith('/') ? defaultRedirect : '/dashboard';
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [roleSelection, setRoleSelection] = useState<{
    email: string;
    password: string;
    roles: string[];
  } | null>(null);
  const [roleSubmitting, setRoleSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(data: FormData) {
    setSubmitError(null);
    setRoleSelection(null);
    try {
      const res = await authApi.login({ email: data.email, password: data.password });
      if (!res.success || !res.data) return;

      const d = res.data as { token?: string; user?: { role: string }; roles?: string[]; message?: string };
      if (d.token && d.user) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', d.token);
          localStorage.setItem('user', JSON.stringify(d.user));
        }
        window.location.href = getDashboardRedirect(d.user.role, redirect);
        return;
      }
      if (d.roles && Array.isArray(d.roles) && d.roles.length > 0) {
        setRoleSelection({
          email: data.email,
          password: data.password,
          roles: d.roles,
        });
        return;
      }
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: Record<string, string[]> };
      setSubmitError(e.message || (e.errors ? 'Validation failed' : 'Invalid email or password.'));
    }
  }

  async function onSelectRole(role: string) {
    if (!roleSelection) return;
    setSubmitError(null);
    setRoleSubmitting(true);
    try {
      const res = await authApi.loginWithRole({
        email: roleSelection.email,
        password: roleSelection.password,
        role: role.toLowerCase(),
      });
      if (res.success && res.data?.token && res.data?.user) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
        window.location.href = getDashboardRedirect(res.data.user.role, redirect);
      }
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: Record<string, string[]> };
      setSubmitError(e.message || (e.errors ? 'Validation failed' : 'Login failed. Please try again.'));
    } finally {
      setRoleSubmitting(false);
    }
  }

  if (roleSelection) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Choose account</CardTitle>
          <CardDescription>
            This email is registered for more than one role. Select which account to use.
          </CardDescription>
        </CardHeader>
        <div className="space-y-4 px-6 pb-6">
          {submitError && (
            <Alert variant="error" title="Error">
              {submitError}
            </Alert>
          )}
          <div className="grid gap-3">
            {roleSelection.roles.map((r) => (
              <Button
                key={r}
                type="button"
                variant="outline"
                size="lg"
                className="w-full justify-start"
                onClick={() => onSelectRole(r)}
                disabled={roleSubmitting}
              >
                {roleSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Signing in...
                  </span>
                ) : (
                  <>
                    {r === 'USER' && '👤 User — Browse & book services'}
                    {r === 'PROVIDER' && '🔧 Provider — Manage services & bookings'}
                    {r === 'ADMIN' && '⚙️ Admin'}
                    {!['USER', 'PROVIDER', 'ADMIN'].includes(r) && r}
                  </>
                )}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => setRoleSelection(null)}
            disabled={roleSubmitting}
          >
            Back to sign in
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to your account to continue.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {submitError && (
          <Alert variant="error" title="Error">
            {submitError}
          </Alert>
        )}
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
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <CardFooter className="flex-col items-stretch gap-3 sm:flex-row">
          <Button type="submit" fullWidth loading={isSubmitting} size="lg">
            Sign in
          </Button>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
