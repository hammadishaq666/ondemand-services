import Link from 'next/link';
import { VerifyEmailForm } from '@/components/auth/VerifyEmailForm';
import { Suspense } from 'react';

function VerifyEmailContent() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-12">
      <div className="absolute top-6 left-4 right-4 flex justify-center sm:justify-start">
        <Link href="/" className="text-lg font-bold text-slate-900 dark:text-white">
          OnDemand
        </Link>
      </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Check your email
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Enter the 6-digit code we sent to your email address.
          </p>
        </div>
        <Suspense fallback={<div className="text-center text-slate-500">Loading…</div>}>
          <VerifyEmailForm />
        </Suspense>
      </div>
      <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <Link href="/login" className="font-medium text-primary-600 hover:underline dark:text-primary-400">
          Sign in
        </Link>
        {' · '}
        <Link href="/" className="font-medium text-slate-700 hover:underline dark:text-slate-300">
          Back to home
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
