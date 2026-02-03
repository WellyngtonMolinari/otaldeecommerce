"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Store } from "lucide-react";
import dynamic from "next/dynamic";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

export default function SellersPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center">
            <h1 className="text-lg font-semibold md:text-2xl">Vendedores Conectados</h1>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vendedor Shopee</CardTitle>
                <Store className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">LojaDoJoao</div>
                <p className="text-xs text-muted-foreground">Conectado em 12/05/2024</p>
              </CardContent>
              <CardFooter>
                 <Button variant="outline" size="sm">Gerenciar</Button>
              </CardFooter>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vendedor Mercado Livre</CardTitle>
                 <Store className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">EmporioDaMaria</div>
                <p className="text-xs text-muted-foreground">Conectado em 10/04/2024</p>
              </CardContent>
               <CardFooter>
                 <Button variant="outline" size="sm">Gerenciar</Button>
              </CardFooter>
            </Card>
            <Card className="border-dashed">
              <CardHeader className="pb-4">
                <CardTitle>Adicionar Nova Conexão</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" /> Conectar Shopee
                </Button>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" /> Conectar Mercado Livre
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
