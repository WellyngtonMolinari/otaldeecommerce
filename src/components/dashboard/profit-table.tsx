"use client";

import * as React from "react";
import {
  getCoreRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import {
  collection,
  query,
  writeBatch,
  doc,
  serverTimestamp,
  where,
  type Firestore,
} from "firebase/firestore";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Product } from "@/types";
import { columns } from "./columns";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useToast } from "@/hooks/use-toast";
import { EditProductDialog } from "./edit-product-dialog";
import { useCollection, useFirebase, useMemoFirebase, initiateAnonymousSignIn, WithId } from "@/firebase";

const mockSellers: Record<string, string> = {
  mock_seller_1: "LojaDoJoao",
  mock_seller_2: "EmporioDaMaria",
};

const mockProducts: Omit<Product, "id" | "computed" | "ownerId">[] = [
  {
    title: "Premium Wireless Headphones",
    description: "Experience immersive sound with these noise-cancelling wireless headphones. Long-lasting battery and comfortable design for all-day wear.",
    external_id: "SHP12345",
    image_url: PlaceHolderImages.find(p => p.id === 'product-1')?.imageUrl ?? "",
    seller_id: "mock_seller_1",
    status: "active",
    inventory: { stock_quantity: 155 },
    financials: {
      sale_price: 299.9,
      cost_price: 120.0,
      platform_fee_fixed: 3.0,
      platform_fee_percent: 0.18,
      shipping_cost_seller: 15.0,
    },
  },
  {
    title: "Ergonomic Mechanical Keyboard",
    description: "A high-performance mechanical keyboard with customizable RGB lighting and ergonomic design for comfortable typing.",
    external_id: "ML67890",
    image_url: PlaceHolderImages.find(p => p.id === 'product-2')?.imageUrl ?? "",
    seller_id: "mock_seller_2",
    status: "active",
    inventory: { stock_quantity: 80 },
    financials: {
      sale_price: 450.0,
      cost_price: 210.0,
      platform_fee_fixed: 5.0,
      platform_fee_percent: 0.2,
      shipping_cost_seller: 25.0,
    },
  },
  {
    title: "Smart Health Tracker Watch",
    description: "Monitor your health and fitness goals with this stylish smart watch. Tracks heart rate, sleep, and various activities.",
    external_id: "SHP54321",
    image_url: PlaceHolderImages.find(p => p.id === 'product-3')?.imageUrl ?? "",
    seller_id: "mock_seller_1",
    status: "inactive",
    inventory: { stock_quantity: 0 },
    financials: {
      sale_price: 199.9,
      cost_price: 80.0,
      platform_fee_fixed: 3.0,
      platform_fee_percent: 0.18,
      shipping_cost_seller: 10.0,
    },
  },
];

export function ProfitTable({ sellerId }: { sellerId?: string }) {
  const [updatedRowIds, setUpdatedRowIds] = React.useState<Set<string>>(new Set());
  const [editingProduct, setEditingProduct] = React.useState<WithId<Product> | null>(null);
  const { toast } = useToast();

  const { firestore, auth, user, isUserLoading } = useFirebase();

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;

    const baseQuery = query(collection(firestore, "products"), where("ownerId", "==", user.uid));
    
    if (sellerId && sellerId !== 'all') {
        return query(baseQuery, where("seller_id", "==", sellerId));
    }
    
    return baseQuery;
  }, [firestore, user?.uid, sellerId]);

  const { data: products, isLoading: productsLoading, error: productsError } = useCollection<Product>(productsQuery);

  React.useEffect(() => {
    if (productsError) {
      console.error("Error fetching products:", productsError);
      toast({
        variant: "destructive",
        title: "Erro de Conexão",
        description: productsError.message || "Não foi possível conectar ao banco de dados.",
      });
    }
  }, [productsError, toast]);
  
  const table = useReactTable({
    data: products ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      firestore,
      editProduct: (product: WithId<Product>) => {
        setEditingProduct(product);
      }
    },
  });

  React.useEffect(() => {
    if (!products) return;

    const snapshotIds = new Set(products.map(p => p.id));
    const previousIds = new Set(table.getRowModel().rows.map(r => r.original.id));
    const modifiedIds = new Set<string>();

    products.forEach(product => {
        const previousProduct = table.getRowModel().rowsById[product.id]?.original;
        if (previousProduct && JSON.stringify(product) !== JSON.stringify(previousProduct)) {
            modifiedIds.add(product.id);
        }
    });

    const newIds = new Set([...snapshotIds].filter(id => !previousIds.has(id)));
    const allUpdatedIds = new Set([...modifiedIds, ...newIds]);

    if (allUpdatedIds.size > 0) {
      setUpdatedRowIds(current => new Set([...Array.from(current), ...Array.from(allUpdatedIds)]));
      setTimeout(() => {
        setUpdatedRowIds(current => {
          const newSet = new Set(current);
          allUpdatedIds.forEach(id => newSet.delete(id));
          return newSet;
        });
      }, 1500);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);


  const seedDatabase = async () => {
    if (!firestore || !user) {
      toast({ variant: "destructive", title: "Usuário não autenticado." });
      return;
    }
    
    try {
      const batch = writeBatch(firestore);
      
      // Seed sellers first to get their IDs
      const sellerRefs: Record<string, string> = {};
      for (const sellerKey in mockSellers) {
        const sellerRef = doc(collection(firestore, "sellers"));
        sellerRefs[sellerKey] = sellerRef.id;
        batch.set(sellerRef, {
            ownerId: user.uid,
            sellerName: mockSellers[sellerKey],
            platform: sellerKey === 'mock_seller_1' ? 'shopee' : 'mercadolivre',
            // Add other seller fields as needed
        });
      }
      
      mockProducts.forEach((product) => {
        const docRef = doc(collection(firestore, "products"));
        
        const { sale_price, cost_price, platform_fee_percent, platform_fee_fixed, shipping_cost_seller } = product.financials;
        const platform_fee = sale_price * platform_fee_percent + platform_fee_fixed;
        const total_costs = cost_price + platform_fee + shipping_cost_seller;
        const margin_value = sale_price - total_costs;
        const margin_percent = sale_price > 0 ? margin_value / sale_price : 0;
        
        const finalProduct = {
            ...product,
            ownerId: user.uid,
            seller_id: product.seller_id, // Keep the mock key for now. It can be updated to use real refs later.
            computed: {
                margin_value,
                margin_percent,
                last_updated: serverTimestamp(),
            }
        };

        batch.set(docRef, finalProduct);
      });
      await batch.commit();
      toast({
        title: "Banco de dados populado",
        description: `${mockProducts.length} produtos foram adicionados.`,
      });
    } catch (error) {
      console.error("Error seeding database: ", error);
      toast({
        variant: "destructive",
        title: "Falha ao popular",
        description: "Não foi possível popular o banco de dados. Verifique o console para erros.",
      });
    }
  };

  const loading = productsLoading || isUserLoading;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Gerenciamento de Lucro</CardTitle>
          <CardDescription>
            Visualize e edite os custos e preços dos seus produtos. As margens são atualizadas em tempo real.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={columns.length}>
                        <Skeleton className="h-12 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className={updatedRowIds.has(row.original.id) ? 'highlight-update' : ''}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      <p className="mb-4">Nenhum produto encontrado.</p>
                      <Button onClick={seedDatabase} disabled={!user}>Popular com dados de exemplo</Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {editingProduct && firestore && (
        <EditProductDialog 
          product={editingProduct}
          isOpen={!!editingProduct}
          onOpenChange={(open) => {
            if (!open) {
              setEditingProduct(null);
            }
          }}
          firestore={firestore}
        />
      )}
    </>
  );
}
