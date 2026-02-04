export interface Seller {
  id: string;
  ownerId: string;
  platform: 'shopee' | 'mercadolivre';
  sellerName: string;
  accessToken: string;
  refreshToken: string;
  config: {
    taxRateInvoice: number;
    agencyCommission: number;
  };
}

export interface Product {
  id: string;
  ownerId: string;
  sellerId: string;
  externalId: string;
  title: string;
  description?: string;
  imageUrl: string;
  status: 'active' | 'inactive';
  inventory?: {
    stockQuantity: number;
  };
  financials: {
    salePrice: number;
    costPrice: number;
    platformFeeFixed: number;
    platformFeePercent: number;
    shippingCostSeller: number;
    adsSpend?: number;
    adsRevenue?: number;
  };
  computed: {
    marginValue: number;
    marginPercent: number;
    roas?: number;
    lastUpdated: number;
  };
}
