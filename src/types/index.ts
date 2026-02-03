import type { Timestamp } from 'firebase/firestore';

export interface Seller {
  id: string;
  ownerId: string;
  platform: 'shopee' | 'mercadolivre';
  seller_name: string;
  access_token: string;
  refresh_token: string;
  config: {
    tax_rate_invoice: number;
    agency_commission: number;
  };
}

export interface Product {
  id: string;
  ownerId: string;
  seller_id: string;
  external_id: string;
  title: string;
  description?: string;
  image_url: string;
  status: 'active' | 'inactive';
  inventory?: {
    stock_quantity: number;
  };
  financials: {
    sale_price: number;
    cost_price: number;
    platform_fee_fixed: number;
    platform_fee_percent: number;
    shipping_cost_seller: number;
  };
  computed: {
    margin_value: number;
    margin_percent: number;
    last_updated: Timestamp;
  };
}
