import UserHeader from '@/components/UserHeader';
import { HomeOrRedirect } from '@/components/RedirectUserToDashboard';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <HomeOrRedirect />
      </main>
    </div>
  );
}
