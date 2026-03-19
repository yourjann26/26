'use client';

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";

export function DashboardHeader() {
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border px-4 lg:px-6">
      <Logo />
      <Button variant="ghost" size="icon" onClick={handleLogout}>
        <LogOut className="h-5 w-5" />
        <span className="sr-only">Logout</span>
      </Button>
    </header>
  );
}
