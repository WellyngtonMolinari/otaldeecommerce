"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, TrendingUp, Target, HandCoins } from "lucide-react";
import dynamic from "next/dynamic";
import { SalesTrendChart } from "@/components/dashboard/revenue-chart";
import { RevenueBySellerChart } from "@/components/dashboard/sales-by-channel-chart";
import { useState, useEffect, useCallback } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Seller, Product } from "@/types";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

type SummaryData = {
  totalRevenue: string;
  totalProfit: string;
  avgMargin: string;
  avgRoas: string;
};

const initialSummary: SummaryData = {
  totalRevenue: "R$0,00",
  totalProfit: "R$0,00",
  avgMargin: "0,0%",
  avgRoas: "0.0x",
};

export default function DashboardPage() {
  const [period, setPeriod] = useState("30");
  const [summary, setSummary] = useState<SummaryData>(initialSummary);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [sellersRes, productsRes] = await Promise.all([
        fetch('/api/sellers'),
        fetch('/api/products')
      ]);
      const sellersData = await sellersRes.json();
      const productsData = await productsRes.json();
      setSellers(sellersData);
      setProducts(productsData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (isLoading || products.length === 0) {
      setSummary(initialSummary);
      return;
    }
    
    const activeProducts = products.filter(p => p.status === 'active');
    
    // Simulate historical revenue and profit for the period
    let totalRevenue = 485340.75;
    let totalProfit = 112980.40;
    
    const days = parseInt(period, 10);
    const multiplier = days / 30; // Use 30 days as baseline

    // Add some variability to make it feel more dynamic
    const randomFactor = 1 + (Math.random() - 0.5) * 0.1; // +/- 5%

    totalRevenue = totalRevenue * multiplier * randomFactor;
    totalProfit = totalProfit * multiplier * randomFactor;

    const totalMarginSum = activeProducts.reduce((acc, p) => acc + (p.computed?.marginPercent || 0), 0);
    const avgMargin = activeProducts.length > 0 ? totalMarginSum / activeProducts.length : 0;
    
    const totalAdsSpend = products.reduce((acc, p) => acc + (p.financials.adsSpend || 0), 0);
    const totalAdsRevenue = products.reduce((acc, p) => acc + (p.financials.adsRevenue || 0), 0);
    const avgRoas = totalAdsSpend > 0 ? totalAdsRevenue / totalAdsSpend : 0;

    const newSummary: SummaryData = {
        totalRevenue: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalRevenue),
        totalProfit: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalProfit),
        avgMargin: `${(avgMargin * 100).toFixed(1).replace('.',',')}%`,
        avgRoas: `${avgRoas.toFixed(1)}x`,
    };

    setSummary(newSummary);

  }, [products, sellers, period, isLoading]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-lg font-semibold md:text-2xl shrink-0">Dashboard Geral</h1>
            <div className="flex w-full items-center justify-end gap-4 sm:w-auto">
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
                <CardTitle className="text-sm font-medium">Faturamento Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalRevenue}</div>
                <p className="text-xs text-muted-foreground">
                  Faturamento do período selecionado
                </p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Lucro Líquido</CardTitle>
                <HandCoins className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">{summary.totalProfit}</div>
                <p className="text-xs text-muted-foreground">
                  Lucro líquido do período selecionado
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Margem Média</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={cn("text-2xl font-bold", parseFloat(summary.avgMargin.replace(',', '.')) > 25 ? 'text-green-500' : parseFloat(summary.avgMargin.replace(',', '.')) < 10 ? 'text-red-500' : '')}>
                  {summary.avgMargin}
                </div>
                <p className="text-xs text-muted-foreground">
                  Margem de lucro média dos produtos
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ROAS Médio</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.avgRoas}</div>
                <p className="text-xs text-muted-foreground">Retorno sobre investimento em Ads</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="lg:col-span-4">
              <RevenueBySellerChart sellers={sellers} period={period} />
            </div>
            <div className="lg:col-span-3">
              <SalesTrendChart period={period} />
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
