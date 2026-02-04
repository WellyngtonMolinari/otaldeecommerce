import type { Seller, Product } from '@/types';
import { calculateMargin } from './calculateMargin';

let sellers: Seller[] = [
    {
        id: 'seller-1',
        ownerId: 'user-1',
        platform: 'shopee',
        sellerName: 'Loja Shopee Exemplo',
        accessToken: 'mock_token',
        refreshToken: 'mock_refresh',
        config: { taxRateInvoice: 0.1, agencyCommission: 0.05 },
    },
    {
        id: 'seller-2',
        ownerId: 'user-1',
        platform: 'mercadolivre',
        sellerName: 'Mercado Livre Vendas',
        accessToken: 'mock_token',
        refreshToken: 'mock_refresh',
        config: { taxRateInvoice: 0.12, agencyCommission: 0.03 },
    },
];

let products: Product[] = [
    // 5 products for seller-1 (Shopee)
    { id: 'prod-1', ownerId: 'user-1', sellerId: 'seller-1', externalId: 'SHP001', title: 'Fone de Ouvido Bluetooth 5.0', imageUrl: 'https://picsum.photos/seed/1/200/200', status: 'active', inventory: { stockQuantity: 150 }, financials: { salePrice: 120.00, costPrice: 45.00, platformFeeFixed: 3.00, platformFeePercent: 0.18, shippingCostSeller: 10.00, adsSpend: 200, adsRevenue: 1500 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-2', ownerId: 'user-1', sellerId: 'seller-1', externalId: 'SHP002', title: 'Capa de Silicone para iPhone 13', imageUrl: 'https://picsum.photos/seed/2/200/200', status: 'active', inventory: { stockQuantity: 300 }, financials: { salePrice: 45.00, costPrice: 10.00, platformFeeFixed: 3.00, platformFeePercent: 0.18, shippingCostSeller: 5.00, adsSpend: 50, adsRevenue: 400 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-3', ownerId: 'user-1', sellerId: 'seller-1', externalId: 'SHP003', title: 'Smartwatch com Monitor Cardíaco', imageUrl: 'https://picsum.photos/seed/3/200/200', status: 'inactive', inventory: { stockQuantity: 0 }, financials: { salePrice: 250.00, costPrice: 90.00, platformFeeFixed: 3.00, platformFeePercent: 0.18, shippingCostSeller: 12.00, adsSpend: 300, adsRevenue: 2000 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-4', ownerId: 'user-1', sellerId: 'seller-1', externalId: 'SHP004', title: 'Teclado Mecânico Gamer RGB', imageUrl: 'https://picsum.photos/seed/4/200/200', status: 'active', inventory: { stockQuantity: 50 }, financials: { salePrice: 350.00, costPrice: 150.00, platformFeeFixed: 3.00, platformFeePercent: 0.18, shippingCostSeller: 20.00, adsSpend: 500, adsRevenue: 3500 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-5', ownerId: 'user-1', sellerId: 'seller-1', externalId: 'SHP005', title: 'Mouse sem Fio Ergonômico', imageUrl: 'https://picsum.photos/seed/5/200/200', status: 'active', inventory: { stockQuantity: 120 }, financials: { salePrice: 80.00, costPrice: 30.00, platformFeeFixed: 3.00, platformFeePercent: 0.18, shippingCostSeller: 7.00, adsSpend: 80, adsRevenue: 600 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    // 5 products for seller-2 (Mercado Livre)
    { id: 'prod-6', ownerId: 'user-1', sellerId: 'seller-2', externalId: 'MLB001', title: 'Cadeira Gamer Ergonômica', imageUrl: 'https://picsum.photos/seed/6/200/200', status: 'active', inventory: { stockQuantity: 30 }, financials: { salePrice: 950.00, costPrice: 400.00, platformFeeFixed: 5.00, platformFeePercent: 0.20, shippingCostSeller: 50.00, adsSpend: 1000, adsRevenue: 9000 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-7', ownerId: 'user-1', sellerId: 'seller-2', externalId: 'MLB002', title: 'Monitor Ultrawide 29 polegadas', imageUrl: 'https://picsum.photos/seed/7/200/200', status: 'active', inventory: { stockQuantity: 15 }, financials: { salePrice: 1400.00, costPrice: 800.00, platformFeeFixed: 5.00, platformFeePercent: 0.20, shippingCostSeller: 70.00, adsSpend: 1500, adsRevenue: 12000 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-8', ownerId: 'user-1', sellerId: 'seller-2', externalId: 'MLB003', title: 'Kit de Ferramentas 110 peças', imageUrl: 'https://picsum.photos/seed/8/200/200', status: 'active', inventory: { stockQuantity: 80 }, financials: { salePrice: 180.00, costPrice: 75.00, platformFeeFixed: 5.00, platformFeePercent: 0.20, shippingCostSeller: 15.00, adsSpend: 150, adsRevenue: 1200 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-9', ownerId: 'user-1', sellerId: 'seller-2', externalId: 'MLB004', title: 'Fritadeira Elétrica sem Óleo 5L', imageUrl: 'https://picsum.photos/seed/9/200/200', status: 'active', inventory: { stockQuantity: 45 }, financials: { salePrice: 400.00, costPrice: 220.00, platformFeeFixed: 5.00, platformFeePercent: 0.20, shippingCostSeller: 30.00, adsSpend: 400, adsRevenue: 4500 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
    { id: 'prod-10', ownerId: 'user-1', sellerId: 'seller-2', externalId: 'MLB005', title: 'Webcam Full HD 108p', imageUrl: 'https://picsum.photos/seed/10/200/200', status: 'inactive', inventory: { stockQuantity: 0 }, financials: { salePrice: 220.00, costPrice: 100.00, platformFeeFixed: 5.00, platformFeePercent: 0.20, shippingCostSeller: 18.00, adsSpend: 200, adsRevenue: 1800 }, computed: { marginValue: 0, marginPercent: 0, lastUpdated: 0 } },
];

const calculateComputedValues = (product: Product) => {
    const { marginValue, marginPercent } = calculateMargin(product.financials);
    const { adsSpend, adsRevenue } = product.financials;
    const roas = (adsSpend && adsSpend > 0) ? (adsRevenue || 0) / adsSpend : 0;
    return {
        marginValue,
        marginPercent,
        roas,
        lastUpdated: Date.now(),
    };
};

// Pre-calculate initial computed values
products = products.map(p => ({
    ...p,
    computed: calculateComputedValues(p)
}));


export const db = {
    getSellers: async () => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300));
        return [...sellers];
    },
    getProducts: async (sellerId?: string) => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        if (sellerId && sellerId !== 'all') {
            return [...products.filter(p => p.sellerId === sellerId)];
        }
        return [...products];
    },
    updateProduct: async (productId: string, updates: Partial<Product>) => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 100));
        const index = products.findIndex(p => p.id === productId);
        if (index === -1) {
            throw new Error("Product not found");
        }
        const originalProduct = products[index];
        
        // Deep merge financials if they are part of the update
        const newFinancials = updates.financials 
            ? { ...originalProduct.financials, ...updates.financials }
            : originalProduct.financials;
        
        const newInventory = updates.inventory
            ? { ...originalProduct.inventory, ...updates.inventory }
            : originalProduct.inventory;

        const updatedProduct: Product = {
            ...originalProduct,
            ...updates,
            financials: newFinancials,
            inventory: newInventory as { stockQuantity: number },
        };
        
        // Always recalculate computed values if financials changed
        if (updates.financials) {
            updatedProduct.computed = calculateComputedValues(updatedProduct);
        }

        products[index] = updatedProduct;
        return { ...updatedProduct };
    },
    addSeller: async (seller: Omit<Seller, 'id'>) => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 400));
        const newSeller: Seller = {
            ...seller,
            id: `seller-${Date.now()}`,
        };
        sellers.push(newSeller);
        return newSeller;
    },
    deleteSeller: async (sellerId: string) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const sellerIndex = sellers.findIndex(s => s.id === sellerId);
        if (sellerIndex === -1) {
            throw new Error("Seller not found");
        }
        
        const [deletedSeller] = sellers.splice(sellerIndex, 1);
        
        // Also delete all products associated with this seller
        products = products.filter(p => p.sellerId !== sellerId);

        return deletedSeller;
    }
};
