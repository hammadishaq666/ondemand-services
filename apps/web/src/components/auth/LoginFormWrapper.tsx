'use client';

import { useSearchParams } from 'next/navigation';
import { LoginForm } from './LoginForm';

/**
 * Wrapper that reads search params and passes to LoginForm.
 * Isolates useSearchParams in one component so hook order is stable and Suspense works correctly.
 */
export function LoginFormWrapper() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  return <LoginForm redirect={redirect} />;
}
