"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, Package, TrendingUp, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { SalesByChannelChart } from "@/components/dashboard/sales-by-channel-chart";
import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

type SummaryData = {
  revenue: string;
  revenueChange: string;
  avgMargin: string;
  avgMarginChange: string;
  activeProducts: string;
  activeProductsDesc: string;
  connectedSellers: string;
  connectedSellersDesc: string;
};

const MOCK_SUMMARY_DATA: Record<string, Record<string, SummaryData>> = {
  "all": {
    "7": { revenue: "R$7.123,45", revenueChange: "+5.2% vs prev. 7d", avgMargin: "+25,1%", avgMarginChange: "+2.1%", activeProducts: "1.254", activeProductsDesc: "Em 2 lojas", connectedSellers: "2", connectedSellersDesc: "Shopee, Mercado Livre" },
    "30": { revenue: "R$45.231,89", revenueChange: "+20,1% vs último mês", avgMargin: "+23,5%", avgMarginChange: "+18,1%", activeProducts: "1.254", activeProductsDesc: "Em 2 lojas", connectedSellers: "2", connectedSellersDesc: "Shopee, Mercado Livre" },
    "180": { revenue: "R$250.789,12", revenueChange: "+15.8% vs 6m anteriores", avgMargin: "+22,8%", avgMarginChange: "+12.3%", activeProducts: "1.254", activeProductsDesc: "Em 2 lojas", connectedSellers: "2", connectedSellersDesc: "Shopee, Mercado Livre" },
  },
  "mock_seller_1": {
    "7": { revenue: "R$3.500,10", revenueChange: "+4.1% vs prev. 7d", avgMargin: "+28,9%", avgMarginChange: "+3.1%", activeProducts: "621", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "LojaDoJoao (Shopee)" },
    "30": { revenue: "R$21.000,00", revenueChange: "+18.2% vs último mês", avgMargin: "+26,2%", avgMarginChange: "+15.3%", activeProducts: "621", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "LojaDoJoao (Shopee)" },
    "180": { revenue: "R$115.000,00", revenueChange: "+14.1% vs 6m anteriores", avgMargin: "+25,1%", avgMarginChange: "+11.8%", activeProducts: "621", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "LojaDoJoao (Shopee)" },
  },
  "mock_seller_2": {
    "7": { revenue: "R$3.623,35", revenueChange: "+6.3% vs prev. 7d", avgMargin: "+21,3%", avgMarginChange: "+1.1%", activeProducts: "633", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "EmporioDaMaria (ML)" },
    "30": { revenue: "R$24.231,89", revenueChange: "+22,0% vs último mês", avgMargin: "+20,8%", avgMarginChange: "+21,2%", activeProducts: "633", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "EmporioDaMaria (ML)" },
    "180": { revenue: "R$135.789,12", revenueChange: "+17.5% vs 6m anteriores", avgMargin: "+20,1%", avgMarginChange: "+13.1%", activeProducts: "633", activeProductsDesc: "Nesta loja", connectedSellers: "1", connectedSellersDesc: "EmporioDaMaria (ML)" },
  }
};


export default function DashboardPage() {
  const [seller, setSeller] = useState("all");
  const [period, setPeriod] = useState("30");
  const [summary, setSummary] = useState(MOCK_SUMMARY_DATA.all["30"]);

  useEffect(() => {
    setSummary(MOCK_SUMMARY_DATA[seller]?.[period] ?? MOCK_SUMMARY_DATA.all["30"]);
  }, [seller, period]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-lg font-semibold md:text-2xl shrink-0">Dashboard</h1>
            <div className="flex w-full items-center justify-end gap-4 sm:w-auto">
              <div className="flex items-center gap-2">
                <Label htmlFor="seller-filter" className="text-sm font-medium">Vendedor:</Label>
                <Select value={seller} onValueChange={setSeller}>
                  <SelectTrigger id="seller-filter" className="w-[200px]">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Geral</SelectItem>
                    <SelectItem value="mock_seller_1">LojaDoJoao (Shopee)</SelectItem>
                    <SelectItem value="mock_seller_2">EmporioDaMaria (ML)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="period-filter" className="text-sm font-medium">Período:</Label>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger id="period-filter" className="w-[180px]">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Últimos 7 dias</SelectItem>
                    <SelectItem value="30">Últimos 30 dias</SelectItem>
                    <SelectItem value="180">Últimos 6 meses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.revenue}</div>
                <p className={cn("text-xs", summary.revenueChange.startsWith('+') ? 'text-accent' : summary.revenueChange.startsWith('-') ? 'text-destructive' : 'text-muted-foreground')}>
                  {summary.revenueChange}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Margem Média</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={cn("text-2xl font-bold", summary.avgMargin.startsWith('+') ? 'text-accent' : 'text-destructive')}>
                  {summary.avgMargin}
                </div>
                <p className={cn("text-xs", summary.avgMarginChange.startsWith('+') ? 'text-accent' : summary.avgMarginChange.startsWith('-') ? 'text-destructive' : 'text-muted-foreground')}>
                  {summary.avgMarginChange}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Produtos Ativos</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.activeProducts}</div>
                <p className="text-xs text-muted-foreground">{summary.activeProductsDesc}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vendedores Conectados</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.connectedSellers}</div>
                <p className="text-xs text-muted-foreground">{summary.connectedSellersDesc}</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="lg:col-span-4">
              <RevenueChart sellerId={seller} period={period} />
            </div>
            <div className="lg:col-span-3">
              <SalesByChannelChart sellerId={seller} period={period} />
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
