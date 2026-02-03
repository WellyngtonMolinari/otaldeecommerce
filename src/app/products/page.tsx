"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { ProfitTable } from "@/components/dashboard/profit-table";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

export default function ProductsPage() {
  const [selectedSeller, setSelectedSeller] = useState<string>("all");

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold md:text-2xl">Gerenciamento de Produtos</h1>
             <div className="flex items-center gap-2">
              <Label htmlFor="seller-filter" className="text-sm font-medium">Filtrar por Vendedor:</Label>
              <Select value={selectedSeller} onValueChange={setSelectedSeller}>
                <SelectTrigger id="seller-filter" className="w-[240px]">
                  <SelectValue placeholder="Selecione um vendedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Vendedores</SelectItem>
                  <SelectItem value="mock_seller_1">LojaDoJoao (Shopee)</SelectItem>
                  <SelectItem value="mock_seller_2">EmporioDaMaria (Mercado Livre)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <ProfitTable sellerId={selectedSeller}/>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
