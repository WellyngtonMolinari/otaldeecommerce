"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Store, RefreshCw, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import type { Seller } from "@/types";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

export default function SellersPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [syncingSellerId, setSyncingSellerId] = useState<string | null>(null);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [sellersLoading, setSellersLoading] = useState(true);

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        setSellersLoading(true);
        const response = await fetch('/api/sellers');
        if (!response.ok) {
          throw new Error('Failed to fetch sellers');
        }
        const data = await response.json();
        setSellers(data);
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Erro ao buscar vendedores',
          description: 'Não foi possível carregar a lista de vendedores.',
        });
      } finally {
        setSellersLoading(false);
      }
    };
    fetchSellers();
  }, [toast]);

  const handleSyncProducts = async (seller: Seller) => {
    setSyncingSellerId(seller.id);
    try {
        const response = await fetch('/api/sync-products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sellerId: seller.id }),
        });
        
        if (!response.ok) {
            throw new Error('Sync failed');
        }

        const result = await response.json();

        toast({
            title: 'Sincronização Completa!',
            description: `${result.updatedCount} produtos foram atualizados para ${seller.sellerName}.`,
        });

    } catch (error) {
        console.error("Failed to sync products:", error);
        toast({ variant: 'destructive', title: 'Erro de Sincronização', description: 'Não foi possível atualizar os produtos. Tente novamente.' });
    } finally {
        setSyncingSellerId(null);
    }
  };

  const handleDeleteSeller = async (sellerId: string) => {
    try {
      const response = await fetch(`/api/sellers/${sellerId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete seller');
      }

      setSellers((prevSellers) => prevSellers.filter(s => s.id !== sellerId));
      toast({
        title: 'Vendedor Excluído',
        description: 'O vendedor e todos os seus produtos foram removidos.',
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erro ao excluir vendedor',
        description: 'Não foi possível remover o vendedor. Tente novamente.',
      });
    }
  };


  const isLoading = sellersLoading;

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
            {isLoading ? (
                Array.from({ length: 2 }).map((_, i) => <Card key={i}><CardHeader><Skeleton className="h-5 w-2/4" /></CardHeader><CardContent><Skeleton className="h-8 w-3/4" /></CardContent><CardFooter><Skeleton className="h-10 w-36" /></CardFooter></Card>)
            ) : (
                sellers && sellers.map(seller => (
                    <Card key={seller.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Vendedor {seller.platform === 'shopee' ? 'Shopee' : 'Mercado Livre'}</CardTitle>
                            <Store className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">{seller.sellerName}</div>
                            <p className="text-xs text-muted-foreground">ID: {seller.id}</p>
                        </CardContent>
                        <CardFooter className="flex justify-between">
                            <Button variant="outline" size="sm" onClick={() => handleSyncProducts(seller)} disabled={syncingSellerId === seller.id}>
                                {syncingSellerId === seller.id ? (
                                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                )}
                                {syncingSellerId === seller.id ? 'Sincronizando...' : 'Sincronizar Produtos'}
                            </Button>
                             <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Excluir
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Essa ação não pode ser desfeita. Isso irá excluir permanentemente o vendedor "{seller.sellerName}" e remover todos os seus produtos associados do banco de dados.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteSeller(seller.id)}>
                                    Sim, Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </CardFooter>
                    </Card>
                ))
            )}
            
            <Card className="border-dashed">
              <CardHeader className="pb-4">
                <CardTitle>Adicionar Nova Conexão</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Button onClick={() => router.push('/sellers/connect?platform=shopee')} disabled={isLoading || !!syncingSellerId}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Conectar Shopee
                </Button>
                <Button onClick={() => router.push('/sellers/connect?platform=mercadolivre')} disabled={isLoading || !!syncingSellerId}>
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
