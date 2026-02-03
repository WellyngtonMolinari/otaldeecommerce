"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { ProfitTable } from "@/components/dashboard/profit-table";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import dynamic from "next/dynamic";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

export default function ProductsPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <ProfitTable />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
