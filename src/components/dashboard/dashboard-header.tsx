import { logout } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";

export function DashboardHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border px-4 lg:px-6">
      <Logo />
      <form action={logout}>
        <Button variant="ghost" size="icon" type="submit">
          <LogOut className="h-5 w-5" />
          <span className="sr-only">Logout</span>
        </Button>
      </form>
    </header>
  );
}
