import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Product } from '@/types';

export async function PATCH(request: Request, { params }: { params: { id: string }}) {
    const productId = params.id;
    const updates = await request.json() as Partial<Product>;
    try {
        const updatedProduct = await db.updateProduct(productId, updates);
        return NextResponse.json(updatedProduct);
    } catch(e: any) {
        return NextResponse.json({ error: e.message }, { status: 404 });
    }
}
