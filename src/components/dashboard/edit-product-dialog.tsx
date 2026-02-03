'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { doc, updateDoc } from 'firebase/firestore';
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
            image_url: product.image_url || '',
        });
    }
  }, [product, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const productRef = doc(db, 'products', product.id);
      await updateDoc(productRef, {
        title: values.title,
        description: values.description,
        image_url: values.image_url,
        inventory: values.inventory,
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
