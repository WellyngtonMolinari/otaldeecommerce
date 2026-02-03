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

    if (column.id === 'financials.sale_price') {
      updatedFinancials.sale_price = numericValue;
      fieldToUpdate = 'financials.sale_price';
    } else if (column.id === 'financials.cost_price') {
      updatedFinancials.cost_price = numericValue;
      fieldToUpdate = 'financials.cost_price';
    }

    if (!fieldToUpdate) return;

    // Recalculate margins
    const { sale_price, cost_price, platform_fee_percent, platform_fee_fixed, shipping_cost_seller } = updatedFinancials;
    const platform_fee = sale_price * (platform_fee_percent || 0) + (platform_fee_fixed || 0);
    const total_costs = (cost_price || 0) + platform_fee + (shipping_cost_seller || 0);
    const margin_value = sale_price - total_costs;
    const margin_percent = sale_price > 0 ? margin_value / sale_price : 0;
    
    const updatePayload = {
        [fieldToUpdate]: numericValue,
        'computed.margin_value': margin_value,
        'computed.margin_percent': margin_percent,
        'computed.last_updated': serverTimestamp(),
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
            src={product.image_url}
            alt={product.title}
            width={40}
            height={40}
            className="rounded-md object-cover"
            data-ai-hint="product image"
          />
          <div className="flex flex-col">
            <span className="font-medium max-w-[250px] truncate">{product.title}</span>
            <span className="text-xs text-muted-foreground">{product.external_id}</span>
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
    accessorKey: "financials.sale_price",
    header: "Preço de Venda",
    cell: EditableCell,
  },
  {
    accessorKey: "financials.cost_price",
    header: "Preço de Custo",
    cell: EditableCell,
  },
  {
    accessorKey: "computed.margin_value",
    header: "Margem (Valor)",
    cell: ({ row }) => {
      const value = row.original.computed.margin_value;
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
    accessorKey: "computed.margin_percent",
    header: "Margem (%)",
    cell: ({ row }) => {
      const value = row.original.computed.margin_percent;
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
