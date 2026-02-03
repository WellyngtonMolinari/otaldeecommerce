"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Product } from "@/types";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Image from "next/image";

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
}: {
  getValue: () => any;
  row: any;
  column: any;
}) => {
  const initialValue = getValue();
  const [value, setValue] = React.useState(initialValue);
  const [isEditing, setIsEditing] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const onBlur = async () => {
    setIsEditing(false);
    const numericValue = parseFloat(value);
    if (!isNaN(numericValue) && numericValue !== initialValue) {
      const productRef = doc(db, "products", row.original.id);
      await updateDoc(productRef, {
        "financials.cost_price": numericValue,
      });
    } else {
        setValue(initialValue);
    }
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
    cell: ({ getValue }) => formatCurrency(getValue<number>()),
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
            value > 0 ? "text-accent-foreground" : "text-destructive"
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
            value > 0 ? "text-accent-foreground" : "text-destructive"
          )}
        >
          {(value * 100).toFixed(2)}%
        </span>
      );
    },
  },
];
