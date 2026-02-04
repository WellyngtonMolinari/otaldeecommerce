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
import { useCollection, useFirebase, useMemoFirebase, initiateAnonymousSignIn, type WithId } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { Seller, Product } from "@/types";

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

const initialSummary: SummaryData = {
  revenue: "R$0,00",
  revenueChange: "Calculando...",
  avgMargin: "0,0%",
  avgMarginChange: "Calculando...",
  activeProducts: "0",
  activeProductsDesc: "...",
  connectedSellers: "0",
  connectedSellersDesc: "...",
};


export default function DashboardPage() {
  const [seller, setSeller] = useState("all");
  const [period, setPeriod] = useState("30");
  const [summary, setSummary] = useState<SummaryData>(initialSummary);
  
  const { firestore, auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);
  
  const sellersQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, "sellers"), where("ownerId", "==", user.uid));
  }, [firestore, user?.uid]);

  const { data: sellers, isLoading: sellersLoading } = useCollection<Seller>(sellersQuery);
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, "products"), where("ownerId", "==", user.uid));
  }, [firestore, user?.uid]);

  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsQuery);


  useEffect(() => {
    const isDataLoading = sellersLoading || productsLoading;
    if (isDataLoading || !products || !sellers) {
      setSummary(initialSummary);
      return;
    }
    
    const filteredProducts = seller === 'all'
        ? products
        : products.filter(p => p.sellerId === seller);

    const activeProducts = filteredProducts.filter(p => p.status === 'active');
    const totalRevenue = activeProducts.reduce((acc, p) => acc + (p.financials?.salePrice || 0), 0);
    const totalMarginPercent = activeProducts.reduce((acc, p) => acc + (p.computed?.marginPercent || 0), 0);
    const avgMargin = activeProducts.length > 0 ? totalMarginPercent / activeProducts.length : 0;
    const connectedSellersCount = sellers.length;

    const platformNames = sellers.map(s => s.platform === 'shopee' ? 'Shopee' : 'Mercado Livre');
    const uniquePlatforms = [...new Set(platformNames)];

    const newSummary: SummaryData = {
        revenue: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalRevenue),
        revenueChange: `Valor de ${activeProducts.length} produtos ativos`,
        avgMargin: `${(avgMargin * 100).toFixed(1).replace('.',',')}%`,
        avgMarginChange: "Média de margem de lucro",
        activeProducts: activeProducts.length.toString(),
        activeProductsDesc: seller === 'all' ? `Em ${connectedSellersCount} lojas` : `Nesta loja`,
        connectedSellers: connectedSellersCount.toString(),
        connectedSellersDesc: uniquePlatforms.join(', ') || "Nenhuma",
    };

    setSummary(newSummary);

  }, [products, sellers, seller, period, productsLoading, sellersLoading]);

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
                <Select value={seller} onValueChange={setSeller} disabled={sellersLoading}>
                  <SelectTrigger id="seller-filter" className="w-[200px]">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Geral</SelectItem>
                    {sellers?.map((s: WithId<Seller>) => (
                        <SelectItem key={s.id} value={s.id}>{s.sellerName} ({s.platform})</SelectItem>
                    ))}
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
                <p className="text-xs text-muted-foreground">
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
                <div className={cn("text-2xl font-bold", summary.avgMargin.startsWith('+') || parseFloat(summary.avgMargin) > 0 ? 'text-accent' : parseFloat(summary.avgMargin) < 0 ? 'text-destructive' : '')}>
                  {summary.avgMargin}
                </div>
                <p className="text-xs text-muted-foreground">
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
