'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/types';
import { db } from '@/lib/firebase';
import { Separator } from '../ui/separator';

interface EditProductDialogProps {
  product: Product;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const formSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório.'),
  description: z.string().optional(),
  inventory: z.object({
      stock_quantity: z.coerce.number().int().min(0, 'O estoque não pode ser negativo.'),
  }),
  financials: z.object({
    sale_price: z.coerce.number().min(0, 'O preço de venda deve ser positivo.'),
    cost_price: z.coerce.number().min(0, 'O preço de custo deve ser positivo.'),
    platform_fee_fixed: z.coerce.number().min(0, 'A taxa fixa deve ser positiva.'),
    platform_fee_percent: z.coerce.number().min(0, 'A taxa percentual deve ser positiva.').max(1, 'A taxa deve ser entre 0 (0%) e 1 (100%).'),
    shipping_cost_seller: z.coerce.number().min(0, 'O custo de envio deve ser positivo.'),
  }),
  image_url: z.string().url('URL da imagem inválida.').optional(),
});

export function EditProductDialog({ product, isOpen, onOpenChange }: EditProductDialogProps) {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: product.title || '',
      description: product.description || '',
      inventory: {
        stock_quantity: product.inventory?.stock_quantity ?? 0,
      },
      financials: {
        sale_price: product.financials?.sale_price ?? 0,
        cost_price: product.financials?.cost_price ?? 0,
        platform_fee_fixed: product.financials?.platform_fee_fixed ?? 0,
        platform_fee_percent: product.financials?.platform_fee_percent ?? 0,
        shipping_cost_seller: product.financials?.shipping_cost_seller ?? 0,
      },
      image_url: product.image_url || '',
    },
  });

  React.useEffect(() => {
    if (product) {
        form.reset({
            title: product.title || '',
            description: product.description || '',
            inventory: {
                stock_quantity: product.inventory?.stock_quantity ?? 0,
            },
            financials: {
              sale_price: product.financials?.sale_price ?? 0,
              cost_price: product.financials?.cost_price ?? 0,
              platform_fee_fixed: product.financials?.platform_fee_fixed ?? 0,
              platform_fee_percent: product.financials?.platform_fee_percent ?? 0,
              shipping_cost_seller: product.financials?.shipping_cost_seller ?? 0,
            },
            image_url: product.image_url || '',
        });
    }
  }, [product, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const productRef = doc(db, 'products', product.id);
      
      const { sale_price, cost_price, platform_fee_percent, platform_fee_fixed, shipping_cost_seller } = values.financials;
      const platform_fee = sale_price * platform_fee_percent + platform_fee_fixed;
      const total_costs = cost_price + platform_fee + shipping_cost_seller;
      const margin_value = sale_price - total_costs;
      const margin_percent = sale_price > 0 ? margin_value / sale_price : 0;

      await updateDoc(productRef, {
        title: values.title,
        description: values.description,
        image_url: values.image_url,
        inventory: values.inventory,
        financials: values.financials,
        "computed.margin_value": margin_value,
        "computed.margin_percent": margin_percent,
        "computed.last_updated": serverTimestamp(),
      });
      toast({
        title: 'Produto atualizado!',
        description: `O produto "${values.title}" foi atualizado com sucesso.`,
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating product:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar',
        description: 'Não foi possível atualizar o produto. Tente novamente.',
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Produto</DialogTitle>
          <DialogDescription>
            Faça alterações nas configurações avançadas do seu produto. As alterações serão refletidas no marketplace.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-full sm:w-1/3">
                    <Image
                        src={product.image_url}
                        alt={product.title}
                        width={150}
                        height={150}
                        className="rounded-md object-cover aspect-square w-full"
                    />
                </div>
                <div className="w-full sm:w-2/3 space-y-4">
                    <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Título</FormLabel>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="inventory.stock_quantity"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Quantidade em Estoque</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            </div>
            <FormField
              control={form.control}
              name="image_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL da Imagem de Capa</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={6} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Separator className="my-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="financials.sale_price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço de Venda (R$)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="financials.cost_price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço de Custo (R$)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="financials.shipping_cost_seller"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Custo de Envio (R$)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="financials.platform_fee_fixed"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Taxa Fixa da Plataforma (R$)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="financials.platform_fee_percent"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Taxa Percentual da Plataforma</FormLabel>
                            <FormControl><Input type="number" step="0.01" placeholder="Ex: 0.18 para 18%" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
