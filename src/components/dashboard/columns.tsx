"use client";

import * as React from "react";
import type { ColumnDef, Table as TanstackTable } from "@tanstack/react-table";
import type { Product } from "@/types";
import { doc, serverTimestamp, type Firestore } from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { MoreHorizontal, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { updateDocumentNonBlocking } from "@/firebase";

// Helper for currency formatting
const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

// Editable Cell Component
const EditableCell = ({
  getValue,
  row,
  column,
  table,
}: {
  getValue: () => any;
  row: any;
  column: any;
  table: TanstackTable<Product>;
}) => {
  const initialValue = getValue();
  const [value, setValue] = React.useState(initialValue);
  const [isEditing, setIsEditing] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { firestore } = table.options.meta as any;

  const onBlur = () => {
    setIsEditing(false);
    const numericValue = parseFloat(value);

    if (isNaN(numericValue) || numericValue === initialValue) {
      setValue(initialValue);
      return;
    }

    const product = row.original as Product;
    const productRef = doc(firestore as Firestore, "products", product.id);
    
    const updatedFinancials = { ...product.financials };
    let fieldToUpdate: string | null = null;

    if (column.id === 'financials.salePrice') {
      updatedFinancials.salePrice = numericValue;
      fieldToUpdate = 'financials.salePrice';
    } else if (column.id === 'financials.costPrice') {
      updatedFinancials.costPrice = numericValue;
      fieldToUpdate = 'financials.costPrice';
    }

    if (!fieldToUpdate) return;

    // Recalculate margins
    const { salePrice, costPrice, platformFeePercent, platformFeeFixed, shippingCostSeller } = updatedFinancials;
    const platformFee = salePrice * (platformFeePercent || 0) + (platformFeeFixed || 0);
    const totalCosts = (costPrice || 0) + platformFee + (shippingCostSeller || 0);
    const marginValue = salePrice - totalCosts;
    const marginPercent = salePrice > 0 ? marginValue / salePrice : 0;
    
    const updatePayload = {
        'financials.salePrice': updatedFinancials.salePrice,
        'financials.costPrice': updatedFinancials.costPrice,
        'computed.marginValue': marginValue,
        'computed.marginPercent': marginPercent,
        'computed.lastUpdated': serverTimestamp(),
    };

    updateDocumentNonBlocking(productRef, updatePayload);
  };


  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);
  
  React.useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  return isEditing ? (
    <Input
      ref={inputRef}
      type="number"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={onBlur}
      onKeyDown={(e) => e.key === 'Enter' && onBlur()}
      className="h-8"
    />
  ) : (
    <div onClick={() => setIsEditing(true)} className="cursor-pointer min-h-[2rem] flex items-center">
      {formatCurrency(value)}
    </div>
  );
};

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "title",
    header: "Produto",
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex items-center gap-3">
          <Image
            src={product.imageUrl}
            alt={product.title}
            width={40}
            height={40}
            className="rounded-md object-cover"
            data-ai-hint="product image"
          />
          <div className="flex flex-col">
            <span className="font-medium max-w-[250px] truncate">{product.title}</span>
            <span className="text-xs text-muted-foreground">{product.externalId}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge variant={status === "active" ? "default" : "outline"}
          className={cn(
            status === 'active' ? 'bg-green-600/20 text-green-400 border-green-600/30' : 'bg-gray-600/20 text-gray-400 border-gray-600/30' 
          )}
        >
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "financials.salePrice",
    header: "Preço de Venda",
    cell: EditableCell,
  },
  {
    accessorKey: "financials.costPrice",
    header: "Preço de Custo",
    cell: EditableCell,
  },
  {
    accessorKey: "computed.marginValue",
    header: "Margem (Valor)",
    cell: ({ row }) => {
      const value = row.original.computed.marginValue;
      return (
        <span
          className={cn(
            "font-medium",
            value > 0 ? "text-accent" : value < 0 ? "text-destructive" : ""
          )}
        >
          {formatCurrency(value)}
        </span>
      );
    },
  },
  {
    accessorKey: "computed.marginPercent",
    header: "Margem (%)",
    cell: ({ row }) => {
      const value = row.original.computed.marginPercent;
      return (
        <span
          className={cn(
            "font-medium",
            value > 0 ? "text-accent" : value < 0 ? "text-destructive" : ""
          )}
        >
          {(value * 100).toFixed(2)}%
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="text-center">Ações</div>,
    cell: ({ row, table }) => {
      const product = row.original;
      const meta = table.options.meta as any;

      return (
        <div className="text-center">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menu</span>
                <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => meta.editProduct(product)}>
                <Edit className="mr-2 h-4 w-4" />
                Edição Avançada
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      );
    },
  },
];
