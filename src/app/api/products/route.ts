import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const sellerId = searchParams.get('sellerId');
    const products = await db.getProducts(sellerId || undefined);
    return NextResponse.json(products);
}
