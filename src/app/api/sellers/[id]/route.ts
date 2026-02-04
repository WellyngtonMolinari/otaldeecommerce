import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(request: Request, { params }: { params: { id: string }}) {
    const sellerId = params.id;
    if (!sellerId) {
        return NextResponse.json({ error: 'Seller ID is required' }, { status: 400 });
    }
    try {
        const deletedSeller = await db.deleteSeller(sellerId);
        return NextResponse.json({ message: 'Seller and associated products deleted', deletedSellerId: deletedSeller.id });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 404 });
    }
}
