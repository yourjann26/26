import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col">
        <DashboardHeader />
        <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
