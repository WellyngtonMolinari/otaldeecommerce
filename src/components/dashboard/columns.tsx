"use client";

import * as React from "react";
import type { ColumnDef, Table as TanstackTable, Column } from "@tanstack/react-table";
import type { Product } from "@/types";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { MoreHorizontal, Edit, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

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
  
  const { updateProduct } = table.options.meta as any;

  const onBlur = () => {
    setIsEditing(false);
    const numericValue = parseFloat(value);

    if (isNaN(numericValue) || numericValue === initialValue) {
      setValue(initialValue);
      return;
    }
    
    const fieldToUpdate = column.id;
    
    updateProduct(row.original.id, { 
        financials: { 
            ...row.original.financials, 
            [fieldToUpdate.split('.')[1]]: numericValue 
        } 
    });
  };


  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);
  
  React.useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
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
      className="h-8 w-24 bg-background focus:bg-card p-1"
    />
  ) : (
    <div onClick={() => setIsEditing(true)} className="cursor-pointer min-h-[2rem] flex items-center px-1 -mx-1 rounded-md hover:bg-muted/50">
      {formatCurrency(value)}
    </div>
  );
};

const SortableHeader = ({ column, children }: { column: Column<Product, any>, children: React.ReactNode }) => {
  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      className="-ml-4"
    >
      {children}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  )
}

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
          {status === 'active' ? 'Ativo' : 'Inativo'}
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
    header: ({ column }) => <SortableHeader column={column}>Margem (R$)</SortableHeader>,
    cell: ({ row }) => {
      const value = row.original.computed?.marginValue ?? 0;
      return (
        <span
          className={cn(
            "font-medium",
            value > 0 ? "" : value < 0 ? "text-red-500" : ""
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
      const value = row.original.computed?.marginPercent ?? 0;
      return (
        <span
          className={cn(
            "font-medium",
            value < 0.1 ? "text-red-500" : value > 0.25 ? "text-green-500" : ""
          )}
        >
          {(value * 100).toFixed(1).replace('.',',')}%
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
