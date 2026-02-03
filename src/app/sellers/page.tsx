"use client";

import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Store, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import { useCollection, useFirebase, useMemoFirebase, WithId, addDocumentNonBlocking, initiateAnonymousSignIn } from "@/firebase";
import { collection, query, where, writeBatch, doc, serverTimestamp } from "firebase/firestore";
import type { Seller, Product } from "@/types";
import { useState, useEffect } from "react";
import { syncProducts } from "@/ai/flows/sync-products";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

export default function SellersPage() {
  const { firestore, auth, user, isUserLoading } = useFirebase();
  const { toast } = useToast();
  const [syncingSellerId, setSyncingSellerId] = useState<string | null>(null);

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

  const handleAddSeller = async (platform: 'shopee' | 'mercadolivre') => {
    if (!firestore || !user) {
        toast({ variant: 'destructive', title: 'Erro', description: 'Você precisa estar logado para adicionar um vendedor.' });
        return;
    }
    const sellerName = platform === 'shopee' ? `LojaShopee${Math.floor(Math.random() * 1000)}` : `EmporioML${Math.floor(Math.random() * 1000)}`;
    
    const newSeller: Omit<Seller, 'id'> = {
        ownerId: user.uid,
        platform: platform,
        sellerName: sellerName,
        accessToken: 'mock_access_token', // Placeholder
        refreshToken: 'mock_refresh_token', // Placeholder
        config: { // Placeholder
            taxRateInvoice: 0,
            agencyCommission: 0,
        }
    };
    
    addDocumentNonBlocking(collection(firestore, "sellers"), newSeller);
    
    toast({
      title: 'Vendedor Adicionado!',
      description: `O vendedor ${sellerName} foi adicionado. Sincronize para buscar os produtos.`,
    });
  };
  
  const handleSyncProducts = async (seller: WithId<Seller>) => {
    if (!firestore || !user) return;
    setSyncingSellerId(seller.id);
    try {
        const generatedProducts = await syncProducts({ platform: seller.platform, sellerName: seller.sellerName });

        if (!generatedProducts || generatedProducts.length === 0) {
            toast({ title: 'Nenhum produto encontrado', description: 'A simulação não retornou produtos para este vendedor.' });
            return;
        }

        const batch = writeBatch(firestore);
        
        generatedProducts.forEach((p) => {
            const productRef = doc(collection(firestore, "products"));
            
            const costPrice = p.salePrice * (Math.random() * (0.6 - 0.4) + 0.4); // Cost is 40-60% of sale price
            const platformFeePercent = seller.platform === 'shopee' ? 0.18 : 0.20;
            const platformFeeFixed = seller.platform === 'shopee' ? 3 : 5;
            const shippingCostSeller = p.salePrice * 0.05; // Mock 5% shipping cost

            const platformFee = p.salePrice * platformFeePercent + platformFeeFixed;
            const totalCosts = costPrice + platformFee + shippingCostSeller;
            const marginValue = p.salePrice - totalCosts;
            const marginPercent = p.salePrice > 0 ? marginValue / p.salePrice : 0;
            
            const newProduct: Omit<Product, 'id'> = {
                ownerId: user.uid,
                sellerId: seller.id,
                externalId: p.externalId,
                title: p.title,
                imageUrl: p.imageUrl,
                status: 'active',
                inventory: {
                    stockQuantity: p.stockQuantity,
                },
                financials: {
                    salePrice: p.salePrice,
                    costPrice: costPrice,
                    platformFeeFixed: platformFeeFixed,
                    platformFeePercent: platformFeePercent,
                    shippingCostSeller: shippingCostSeller,
                },
                computed: {
                    marginValue,
                    marginPercent,
                    lastUpdated: serverTimestamp(),
                }
            };
            batch.set(productRef, newProduct);
        });

        await batch.commit();

        toast({
            title: 'Sincronização Completa!',
            description: `${generatedProducts.length} produtos foram sincronizados para ${seller.sellerName}.`,
        });

    } catch (error) {
        console.error("Failed to sync products:", error);
        toast({ variant: 'destructive', title: 'Erro de Sincronização', description: 'Não foi possível buscar os produtos. Tente novamente.' });
    } finally {
        setSyncingSellerId(null);
    }
  };

  const isLoading = sellersLoading || isUserLoading;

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
                        <CardFooter>
                            <Button variant="outline" size="sm" onClick={() => handleSyncProducts(seller)} disabled={syncingSellerId === seller.id}>
                                {syncingSellerId === seller.id ? (
                                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                )}
                                {syncingSellerId === seller.id ? 'Sincronizando...' : 'Sincronizar Produtos'}
                            </Button>
                        </CardFooter>
                    </Card>
                ))
            )}
            
            <Card className="border-dashed">
              <CardHeader className="pb-4">
                <CardTitle>Adicionar Nova Conexão</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Button onClick={() => handleAddSeller('shopee')} disabled={isUserLoading || !!syncingSellerId}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Conectar Shopee
                </Button>
                <Button onClick={() => handleAddSeller('mercadolivre')} disabled={isUserLoading || !!syncingSellerId}>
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
