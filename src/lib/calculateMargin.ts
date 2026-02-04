import type { Product } from "@/types";

export function calculateMargin(
    financials: Product['financials']
): { marginValue: number, marginPercent: number } {
    const { salePrice, costPrice, platformFeePercent, platformFeeFixed, shippingCostSeller } = financials;
    const platformFee = salePrice * (platformFeePercent || 0) + (platformFeeFixed || 0);
    const totalCosts = (costPrice || 0) + platformFee + (shippingCostSeller || 0);
    const marginValue = salePrice - totalCosts;
    const marginPercent = salePrice > 0 ? marginValue / salePrice : 0;

    return { marginValue, marginPercent };
}
