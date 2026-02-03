'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { doc, serverTimestamp, type Firestore } from 'firebase/firestore';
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
import { Separator } from '../ui/separator';
import { updateDocumentNonBlocking } from '@/firebase';

interface EditProductDialogProps {
  product: Product;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  firestore: Firestore;
}

const formSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório.'),
  description: z.string().optional(),
  inventory: z.object({
      stockQuantity: z.coerce.number().int().min(0, 'O estoque não pode ser negativo.'),
  }),
  financials: z.object({
    salePrice: z.coerce.number().min(0, 'O preço de venda deve ser positivo.'),
    costPrice: z.coerce.number().min(0, 'O preço de custo deve ser positivo.'),
    platformFeeFixed: z.coerce.number().min(0, 'A taxa fixa deve ser positiva.'),
    platformFeePercent: z.coerce.number().min(0, 'A taxa percentual deve ser positiva.').max(1, 'A taxa deve ser entre 0 (0%) e 1 (100%).'),
    shippingCostSeller: z.coerce.number().min(0, 'O custo de envio deve ser positivo.'),
  }),
  imageUrl: z.string().url('URL da imagem inválida.').optional(),
});

export function EditProductDialog({ product, isOpen, onOpenChange, firestore }: EditProductDialogProps) {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: product.title || '',
      description: product.description || '',
      inventory: {
        stockQuantity: product.inventory?.stockQuantity ?? 0,
      },
      financials: {
        salePrice: product.financials?.salePrice ?? 0,
        costPrice: product.financials?.costPrice ?? 0,
        platformFeeFixed: product.financials?.platformFeeFixed ?? 0,
        platformFeePercent: product.financials?.platformFeePercent ?? 0,
        shippingCostSeller: product.financials?.shippingCostSeller ?? 0,
      },
      imageUrl: product.imageUrl || '',
    },
  });

  React.useEffect(() => {
    if (product) {
        form.reset({
            title: product.title || '',
            description: product.description || '',
            inventory: {
                stockQuantity: product.inventory?.stockQuantity ?? 0,
            },
            financials: {
              salePrice: product.financials?.salePrice ?? 0,
              costPrice: product.financials?.costPrice ?? 0,
              platformFeeFixed: product.financials?.platformFeeFixed ?? 0,
              platformFeePercent: product.financials?.platformFeePercent ?? 0,
              shippingCostSeller: product.financials?.shippingCostSeller ?? 0,
            },
            imageUrl: product.imageUrl || '',
        });
    }
  }, [product, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const productRef = doc(firestore, 'products', product.id);
    
    const { salePrice, costPrice, platformFeePercent, platformFeeFixed, shippingCostSeller } = values.financials;
    const platformFee = salePrice * platformFeePercent + platformFeeFixed;
    const totalCosts = costPrice + platformFee + shippingCostSeller;
    const marginValue = salePrice - totalCosts;
    const marginPercent = salePrice > 0 ? marginValue / salePrice : 0;

    const updatePayload = {
      title: values.title,
      description: values.description,
      imageUrl: values.imageUrl,
      inventory: values.inventory,
      financials: values.financials,
      "computed.marginValue": marginValue,
      "computed.marginPercent": marginPercent,
      "computed.lastUpdated": serverTimestamp(),
    };
    
    updateDocumentNonBlocking(productRef, updatePayload);

    toast({
      title: 'Produto atualizado!',
      description: `As alterações em "${values.title}" foram salvas.`,
    });
    onOpenChange(false);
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
                        src={product.imageUrl}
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
                    name="inventory.stockQuantity"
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
              name="imageUrl"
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
                    name="financials.salePrice"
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
                    name="financials.costPrice"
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
                    name="financials.shippingCostSeller"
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
                    name="financials.platformFeeFixed"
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
                    name="financials.platformFeePercent"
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
