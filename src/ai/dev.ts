'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/product-description-generator.ts';
import '@/ai/flows/profit-margin-analysis.ts';
import '@/ai/flows/sync-products.ts';
