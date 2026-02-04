'use client';

import { useState, useEffect } from 'react';
import { AppHeader } from "@/components/dashboard/app-header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import dynamic from "next/dynamic";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const AppSidebar = dynamic(
  () => import("@/components/dashboard/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false }
);

type Credentials = {
    appId: string;
    secretKey: string;
    accessToken: string;
};

export default function SettingsPage() {
    const { toast } = useToast();
    const [shopeeCreds, setShopeeCreds] = useState<Credentials>({ appId: '', secretKey: '', accessToken: '' });
    const [meliCreds, setMeliCreds] = useState<Credentials>({ appId: '', secretKey: '', accessToken: '' });

    useEffect(() => {
        try {
            const loadedShopeeCreds = localStorage.getItem('shopee_credentials');
            if (loadedShopeeCreds) {
                setShopeeCreds(JSON.parse(loadedShopeeCreds));
            }
            const loadedMeliCreds = localStorage.getItem('mercadolivre_credentials');
            if (loadedMeliCreds) {
                setMeliCreds(JSON.parse(loadedMeliCreds));
            }
        } catch (error) {
            console.error("Failed to load credentials from localStorage", error);
            toast({
                variant: 'destructive',
                title: 'Erro ao carregar configurações',
                description: 'Não foi possível ler as credenciais salvas no seu navegador.',
            });
        }
    }, [toast]);

    const handleSave = (platform: 'shopee' | 'mercadolivre') => {
        try {
            const creds = platform === 'shopee' ? shopeeCreds : meliCreds;
            localStorage.setItem(`${platform}_credentials`, JSON.stringify(creds));
            toast({
                title: 'Configurações Salvas!',
                description: `As credenciais para ${platform === 'shopee' ? 'Shopee' : 'Mercado Livre'} foram salvas localmente.`,
            });
        } catch (error) {
             console.error("Failed to save credentials to localStorage", error);
             toast({
                variant: 'destructive',
                title: 'Erro ao salvar configurações',
                description: 'Não foi possível salvar as credenciais no seu navegador.',
            });
        }
    };

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <AppHeader />
                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                    <h1 className="text-lg font-semibold md:text-2xl">Configurações de Integração</h1>

                    <Tabs defaultValue="shopee" className="w-full max-w-2xl">
                        <TabsList>
                            <TabsTrigger value="shopee">Shopee</TabsTrigger>
                            <TabsTrigger value="mercadolivre">Mercado Livre</TabsTrigger>
                        </TabsList>
                        <TabsContent value="shopee">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Credenciais da Shopee</CardTitle>
                                    <CardDescription>Insira suas credenciais de desenvolvedor da Shopee. Elas serão salvas apenas no seu navegador.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="shopee-app-id">Partner ID</Label>
                                        <Input id="shopee-app-id" value={shopeeCreds.appId} onChange={(e) => setShopeeCreds({...shopeeCreds, appId: e.target.value})} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="shopee-secret-key">Partner Key</Label>
                                        <Input id="shopee-secret-key" type="password" value={shopeeCreds.secretKey} onChange={(e) => setShopeeCreds({...shopeeCreds, secretKey: e.target.value})} />
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button onClick={() => handleSave('shopee')}>Salvar Credenciais Shopee</Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>
                        <TabsContent value="mercadolivre">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Credenciais do Mercado Livre</CardTitle>
                                    <CardDescription>Insira suas credenciais de desenvolvedor do Mercado Livre. Elas serão salvas apenas no seu navegador.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="meli-app-id">App ID</Label>
                                        <Input id="meli-app-id" value={meliCreds.appId} onChange={(e) => setMeliCreds({...meliCreds, appId: e.target.value})} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="meli-secret-key">Secret Key</Label>
                                        <Input id="meli-secret-key" type="password" value={meliCreds.secretKey} onChange={(e) => setMeliCreds({...meliCreds, secretKey: e.target.value})} />
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button onClick={() => handleSave('mercadolivre')}>Salvar Credenciais Mercado Livre</Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>
                    </Tabs>

                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
