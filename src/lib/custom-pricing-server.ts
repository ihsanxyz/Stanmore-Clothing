import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CUSTOM_PRICING,
  type CustomPricingConfig,
} from "@/lib/custom-pricing";

export async function getCustomPricingConfig(): Promise<CustomPricingConfig> {
  if (!process.env.DATABASE_URL) return DEFAULT_CUSTOM_PRICING;

  try {
    const row = await prisma.customConfig.findUnique({ where: { id: 1 } });
    if (!row || !row.data || typeof row.data !== "object") {
      return DEFAULT_CUSTOM_PRICING;
    }
    const data = row.data as Partial<CustomPricingConfig>;
    if (!Array.isArray(data.products) || data.products.length === 0) {
      return DEFAULT_CUSTOM_PRICING;
    }
    return {
      products: data.products,
      printMethods: Array.isArray(data.printMethods)
        ? data.printMethods
        : DEFAULT_CUSTOM_PRICING.printMethods,
      printPositions: Array.isArray(data.printPositions)
        ? data.printPositions
        : DEFAULT_CUSTOM_PRICING.printPositions,
      discountTiers: Array.isArray(data.discountTiers)
        ? data.discountTiers
        : DEFAULT_CUSTOM_PRICING.discountTiers,
    };
  } catch {
    return DEFAULT_CUSTOM_PRICING;
  }
}
