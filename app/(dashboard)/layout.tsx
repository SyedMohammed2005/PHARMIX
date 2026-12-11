
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import { Sidebar } from "@/components/layout/sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import CopilotWidget from "@/components/copilot/copilot-widget";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  return (
    <div className="relative flex min-h-screen bg-gray-50">
      {/* Responsive navigation sidebar */}
      <Sidebar role={currentUser.role} />

      {/* Main application area */}
      <div className="flex min-w-0 flex-1 flex-col pl-0 md:pl-[56px]">
        <DashboardHeader role={currentUser.role} />
<main className="min-w-0 w-full max-w-full flex-1 overflow-x-clip bg-gray-50 p-3 sm:p-4 lg:p-6">
  {children}
</main>
      </div>

      {/* Global floating Copilot */}
      <CopilotWidget />
    </div>
  );
}
