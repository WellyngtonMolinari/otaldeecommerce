'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import type { Seller } from '@/types';

function ConnectMarketplace() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [isConnecting, setIsConnecting] = useState(false);
    
    const platform = searchParams.get('platform');
    const platformName = platform === 'shopee' ? 'Shopee' : platform === 'mercadolivre' ? 'Mercado Livre' : '';
    
    useEffect(() => {
        if (!platform || (platform !== 'shopee' && platform !== 'mercadolivre')) {
            toast({
                variant: 'destructive',
                title: 'Plataforma Inválida',
                description: 'A plataforma de marketplace selecionada não é válida.',
            });
            router.replace('/sellers');
        }
    }, [platform, router, toast]);
    
    const handleConnect = async () => {
        if (!platform) {
            toast({ variant: 'destructive', title: 'Erro', description: 'Plataforma não selecionada.' });
            return;
        }
        setIsConnecting(true);

        const sellerName = platform === 'shopee' ? `LojaShopee${Math.floor(Math.random() * 1000)}` : `EmporioML${Math.floor(Math.random() * 1000)}`;
        
        const newSeller: Omit<Seller, 'id'> = {
            ownerId: 'user-1', // Mock ownerId
            platform: platform as 'shopee' | 'mercadolivre',
            sellerName: sellerName,
            accessToken: 'mock_access_token_' + Math.random().toString(36).substring(2),
            refreshToken: 'mock_refresh_token_' + Math.random().toString(36).substring(2),
            config: {
                taxRateInvoice: 0,
                agencyCommission: 0,
            }
        };

        try {
            const response = await fetch('/api/sellers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSeller),
            });

            if (!response.ok) {
                throw new Error('Failed to add seller');
            }
            
            toast({
              title: 'Conexão Bem-Sucedida!',
              description: `O vendedor ${sellerName} foi adicionado e conectado.`,
            });
            router.push('/sellers');

        } catch (error) {
            console.error("Failed to add seller:", error);
            toast({ variant: 'destructive', title: 'Erro de Conexão', description: 'Não foi possível adicionar o vendedor. Tente novamente.' });
            setIsConnecting(false);
        }
    };
    
    if (!platform) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Conectar com {platformName}</CardTitle>
                    <CardDescription>
                        Você será redirecionado para a página de login do marketplace para autorizar a conexão.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Ao clicar em "Autorizar Conexão", você concorda em permitir que O Tal de Ecommerce acesse seus dados de produtos e vendas de sua conta {platformName}.
                        </p>
                        <Button onClick={handleConnect} disabled={isConnecting} className="w-full">
                            {isConnecting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Conectando...
                                </>
                            ) : (
                                `Autorizar Conexão com ${platformName}`
                            )}
                        </Button>
                        <Button variant="ghost" onClick={() => router.back()} className="w-full">
                            Cancelar
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function ConnectPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        }>
            <ConnectMarketplace />
        </Suspense>
    )
}
