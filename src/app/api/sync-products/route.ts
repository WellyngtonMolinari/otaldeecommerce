import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    const { sellerId } = await request.json();
    if (!sellerId) {
        return NextResponse.json({ error: 'sellerId is required' }, { status: 400 });
    }

    const productsToUpdate = await db.getProducts(sellerId);
    
    const updatePromises = productsToUpdate.map(product => {
        // Apply a random price variation between -10% and +10%
        const priceChange = (Math.random() * 0.2) - 0.1;
        const newSalePrice = parseFloat((product.financials.salePrice * (1 + priceChange)).toFixed(2));
        
        return db.updateProduct(product.id, {
            financials: {
                ...product.financials,
                salePrice: newSalePrice
            }
        });
    });

    const updatedProducts = await Promise.all(updatePromises);
    
    return NextResponse.json({
        message: `${updatedProducts.length} products updated for seller ${sellerId}`,
        updatedCount: updatedProducts.length,
    });
}
