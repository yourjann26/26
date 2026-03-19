'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useUser } from '@/firebase';
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Skeleton } from '@/components/ui/skeleton';

function LoadingScreen() {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <p className="text-muted-foreground">Loading your BrutalPad...</p>
                <Skeleton className="h-4 w-64" />
            </div>
        </div>
    );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return null;
  }
  
  return (
    <div className="flex min-h-screen w-full flex-col">
        <DashboardHeader />
        <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
