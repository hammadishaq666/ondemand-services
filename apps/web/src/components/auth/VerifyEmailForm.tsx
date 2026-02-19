'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardFooter, Alert } from '@/components/ui';
import { authApi } from '@/lib/api';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  otp: z.string().length(6, 'Enter the 6-digit code').regex(/^\d+$/, 'Code must be 6 digits'),
});

type FormData = z.infer<typeof schema>;

export function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const emailFromQuery = searchParams.get('email') || '';
  const emailErrorFromQuery = searchParams.get('emailError') || null;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: emailFromQuery, otp: '' },
  });

  const emailValue = watch('email');

  useEffect(() => {
    if (emailFromQuery) setValue('email', emailFromQuery);
  }, [emailFromQuery, setValue]);

  async function onSubmit(data: FormData) {
    setSubmitError(null);
    try {
      const res = await authApi.verifyEmail({ email: data.email, otp: data.otp });
      if (res.success && res.data) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
        window.location.href = '/login';
      }
    } catch (err: unknown) {
      const e = err as { message?: string };
      setSubmitError(e.message || 'Invalid or expired code. Try again or request a new code.');
    }
  }

  async function onResend() {
    const email = emailValue || emailFromQuery;
    if (!email) {
      setSubmitError('Email is required to resend the code.');
      return;
    }
    setResendSuccess(false);
    setSubmitError(null);
    setResendLoading(true);
    try {
      await authApi.sendVerificationOtp(email);
      setResendSuccess(true);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setSubmitError(e.message || 'Could not send a new code. Try again.');
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          We sent a 6-digit code to your email. Enter it below.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {emailErrorFromQuery && (
          <Alert variant="error" title="Email could not be sent">
            We couldn&apos;t send the verification code. Use &quot;Resend code&quot; below. {emailErrorFromQuery}
          </Alert>
        )}
        {submitError && (
          <Alert variant="error" title="Error">
            {submitError}
          </Alert>
        )}
        {resendSuccess && (
          <Alert variant="success">A new code has been sent to your email.</Alert>
        )}
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
          readOnly={!!emailFromQuery}
        />
        <Input
          label="Verification code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          maxLength={6}
          error={errors.otp?.message}
          {...register('otp')}
        />
        <CardFooter className="flex flex-col items-stretch gap-3">
          <Button type="submit" fullWidth loading={isSubmitting} size="lg">
            Verify and continue
          </Button>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Didn&apos;t get the code?{' '}
            <button
              type="button"
              onClick={onResend}
              disabled={resendLoading}
              className="font-semibold text-primary-600 hover:underline disabled:opacity-50 dark:text-primary-400"
            >
              {resendLoading ? 'Sending…' : 'Resend code'}
            </button>
          </p>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            <Link href="/login" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">
              Back to sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
