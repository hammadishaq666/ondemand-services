'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui';

export function HomeContent() {
  const [isUser, setIsUser] = useState(false);

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    try {
      const u = raw ? JSON.parse(raw) : null;
      setIsUser(u?.role?.toLowerCase() === 'user');
    } catch {
      setIsUser(false);
    }
  }, []);

  if (isUser) {
    return (
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/services">
          <Button size="lg" className="w-full sm:w-auto min-w-[180px]">
            Browse services
          </Button>
        </Link>
        <Link href="/bookings">
          <Button variant="outline" size="lg" className="w-full sm:w-auto min-w-[180px]">
            My Bookings
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <Link href="/signup">
        <Button size="lg" className="w-full sm:w-auto min-w-[180px]">
          Get started
        </Button>
      </Link>
      <Link href="/login">
        <Button variant="outline" size="lg" className="w-full sm:w-auto min-w-[180px]">
          Sign in
        </Button>
      </Link>
    </div>
  );
}
