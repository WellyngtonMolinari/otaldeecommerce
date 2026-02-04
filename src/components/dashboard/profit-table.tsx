"use client";

import * as React from "react";
import {
  getCoreRowModel,
  useReactTable,
  flexRender,
  getSortedRowModel,
  type SortingState,
} from "@tanstack/react-table";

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
import { Skeleton } from "../ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { EditProductDialog } from "./edit-product-dialog";

export function ProfitTable({ sellerId }: { sellerId?: string }) {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [updatedRowIds, setUpdatedRowIds] = React.useState<Set<string>>(new Set());
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const { toast } = useToast();
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: 'computed_marginValue', desc: false }
  ]);
  
  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const url = sellerId && sellerId !== 'all' ? `/api/products?sellerId=${sellerId}` : '/api/products';
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch products");
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
        toast({
          variant: "destructive",
          title: "Erro ao buscar produtos",
          description: "Não foi possível carregar os produtos.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [sellerId, toast]);

  const handleProductUpdate = React.useCallback(async (productId: string, updates: Partial<Product>) => {
    const previousProducts = [...products];
    const updatedProductIndex = products.findIndex(p => p.id === productId);
    if (updatedProductIndex === -1) return;

    const newProducts = [...products];
    const originalProduct = newProducts[updatedProductIndex];
    
    const newFinancials = { ...originalProduct.financials, ...updates.financials };
    const updatedProductData = { ...originalProduct, ...updates, financials: newFinancials };
    
    newProducts[updatedProductIndex] = updatedProductData;
    setProducts(newProducts);
    
    setUpdatedRowIds(current => new Set([...Array.from(current), productId]));
    setTimeout(() => {
      setUpdatedRowIds(current => {
        const newSet = new Set(current);
        newSet.delete(productId);
        return newSet;
      });
    }, 1500);

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update product");
      
      const finalProduct = await response.json();
      setProducts(currentProducts => {
        const finalProducts = [...currentProducts];
        const finalIndex = finalProducts.findIndex(p => p.id === productId);
        if(finalIndex > -1) {
          finalProducts[finalIndex] = finalProduct;
        }
        return finalProducts;
      })

    } catch (error) {
      setProducts(previousProducts);
      toast({
        variant: "destructive",
        title: "Falha na atualização",
        description: "Não foi possível salvar as alterações do produto.",
      });
    }
  }, [products, toast]);
  
  const table = useReactTable({
    data: products ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
    meta: {
      updateProduct: handleProductUpdate,
      editProduct: (product: Product) => {
        setEditingProduct(product);
      }
    },
  });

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
                {isLoading ? (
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
                      Nenhum produto encontrado para este vendedor.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {editingProduct && (
        <EditProductDialog 
          product={editingProduct}
          isOpen={!!editingProduct}
          onOpenChange={(open) => {
            if (!open) {
              setEditingProduct(null);
            }
          }}
          onProductUpdate={handleProductUpdate}
        />
      )}
    </>
  );
}
