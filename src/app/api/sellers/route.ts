import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Seller } from '@/types';

export async function GET() {
    const sellers = await db.getSellers();
    return NextResponse.json(sellers);
}

export async function POST(request: Request) {
    const newSellerData = await request.json() as Omit<Seller, 'id'>;
    const newSeller = await db.addSeller(newSellerData);
    return NextResponse.json(newSeller, { status: 201 });
}
