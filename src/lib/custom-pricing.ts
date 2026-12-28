export type CustomMaterialOption = {
  id: string;
  name: string;
  extraPrice: number;
  /** Optional exact unit price tiers by total quantity (overrides basePrice + extraPrice) */
  qtyTiers?: { minQty: number; unitPrice: number }[];
  /** Optional exact unit price by size label (used for Bendera TC vs Satin) */
  sizePrices?: Record<string, number>;
};

export type CustomSizeOption = {
  label: string;
  extraPrice: number;
};

export type CustomProductConfig = {
  id: string;
  name: string;
  sizeType: "apparel" | "flag";
  basePrice: number;
  leadTimeDays: string;
  materials: CustomMaterialOption[];
  sizes: CustomSizeOption[];
};

export type CustomPrintMethod = {
  id: string;
  name: string;
  extraPrice: number;
};

export type CustomPrintPosition = {
  id: string;
  name: string;
  extraPrice: number;
};

export type CustomDiscountTier = {
  minQty: number;
  discountPercent: number;
};

export type CustomPricingConfig = {
  products: CustomProductConfig[];
  printMethods: CustomPrintMethod[];
  printPositions: CustomPrintPosition[];
  discountTiers: CustomDiscountTier[];
};

const APPAREL_SIZES_5K: CustomSizeOption[] = [
  { label: "S", extraPrice: 0 },
  { label: "M", extraPrice: 0 },
  { label: "L", extraPrice: 0 },
  { label: "XL", extraPrice: 0 },
  { label: "XXL", extraPrice: 5000 },
  { label: "XXXL", extraPrice: 10000 },
];

const APPAREL_SIZES_10K: CustomSizeOption[] = [
  { label: "S", extraPrice: 0 },
  { label: "M", extraPrice: 0 },
  { label: "L", extraPrice: 0 },
  { label: "XL", extraPrice: 0 },
  { label: "XXL", extraPrice: 10000 },
  { label: "XXXL", extraPrice: 20000 },
];

export const DEFAULT_CUSTOM_PRICING: CustomPricingConfig = {
  products: [
    {
      id: "kaos",
      name: "Kaos",
      sizeType: "apparel",
      basePrice: 75000,
      leadTimeDays: "5–7 hari kerja (min. 12 pcs)",
      materials: [
        {
          id: "combed-30s",
          name: "Cotton Combed 30s (Plastisol)",
          extraPrice: 0,
          qtyTiers: [
            { minQty: 1, unitPrice: 75000 },
            { minQty: 36, unitPrice: 70000 },
            { minQty: 101, unitPrice: 65000 },
          ],
        },
        {
          id: "combed-24s",
          name: "Cotton Combed 24s (Plastisol)",
          extraPrice: 10000,
          qtyTiers: [
            { minQty: 1, unitPrice: 85000 },
            { minQty: 36, unitPrice: 80000 },
            { minQty: 101, unitPrice: 75000 },
          ],
        },
        {
          id: "combed-20s",
          name: "Cotton Combed 20s (Plastisol)",
          extraPrice: 20000,
          qtyTiers: [
            { minQty: 1, unitPrice: 95000 },
            { minQty: 36, unitPrice: 90000 },
            { minQty: 101, unitPrice: 85000 },
          ],
        },
        {
          id: "anak-30s",
          name: "Kaos Anak Combed 30s (DTF)",
          extraPrice: 0,
          qtyTiers: [
            { minQty: 1, unitPrice: 60000 },
            { minQty: 12, unitPrice: 55000 },
            { minQty: 36, unitPrice: 50000 },
          ],
        },
        {
          id: "anak-24s",
          name: "Kaos Anak Combed 24s (DTF)",
          extraPrice: 0,
          qtyTiers: [
            { minQty: 1, unitPrice: 65000 },
            { minQty: 12, unitPrice: 60000 },
            { minQty: 36, unitPrice: 55000 },
          ],
        },
      ],
      sizes: APPAREL_SIZES_5K,
    },
    {
      id: "hoodie",
      name: "Hoodie",
      sizeType: "apparel",
      basePrice: 145000,
      leadTimeDays: "7–10 hari kerja (min. 12 pcs)",
      materials: [
        {
          id: "crewneck-fleece",
          name: "Crewneck Fleece Cotton (DTF)",
          extraPrice: 0,
          qtyTiers: [
            { minQty: 1, unitPrice: 145000 },
            { minQty: 36, unitPrice: 140000 },
          ],
        },
        {
          id: "hoodie-fleece",
          name: "Hoodie Fleece Cotton (DTF)",
          extraPrice: 10000,
          qtyTiers: [
            { minQty: 1, unitPrice: 155000 },
            { minQty: 36, unitPrice: 150000 },
          ],
        },
        {
          id: "zipper-hoodie",
          name: "Zipper Hoodie Fleece Cotton (DTF)",
          extraPrice: 30000,
          qtyTiers: [
            { minQty: 1, unitPrice: 175000 },
            { minQty: 36, unitPrice: 170000 },
          ],
        },
      ],
      sizes: APPAREL_SIZES_10K,
    },
    {
      id: "jersey",
      name: "Jersey",
      sizeType: "apparel",
      basePrice: 120000,
      leadTimeDays: "7–10 hari kerja (min. 12 pcs)",
      materials: [
        {
          id: "basic-milano",
          name: "Paket Basic (Dryfit Milano / Brazil)",
          extraPrice: 0,
        },
        {
          id: "standar-benzema",
          name: "Paket Standar (Dryfit Benzema / Airwalk)",
          extraPrice: 10000,
        },
        {
          id: "premium-embosh",
          name: "Paket Premium (Embosh Topo / Straw)",
          extraPrice: 30000,
        },
      ],
      sizes: APPAREL_SIZES_5K,
    },
    {
      id: "jacket",
      name: "Jacket",
      sizeType: "apparel",
      basePrice: 195000,
      leadTimeDays: "10–14 hari kerja (min. 12 pcs)",
      materials: [
        { id: "taslan", name: "Taslan Waterproof", extraPrice: 0 },
        { id: "parasut", name: "Parasut Crinkle", extraPrice: 15000 },
        { id: "canvas-twill", name: "Canvas / Heavy Twill", extraPrice: 35000 },
      ],
      sizes: APPAREL_SIZES_10K,
    },
    {
      id: "polo",
      name: "Polo",
      sizeType: "apparel",
      basePrice: 100000,
      leadTimeDays: "5–8 hari kerja (min. 12 pcs)",
      materials: [
        {
          id: "polo-pique-cvc",
          name: "Polo Pique CVC",
          extraPrice: 0,
          qtyTiers: [
            { minQty: 1, unitPrice: 100000 },
            { minQty: 49, unitPrice: 90000 },
          ],
        },
      ],
      sizes: APPAREL_SIZES_10K,
    },
    {
      id: "workshirt",
      name: "Workshirt",
      sizeType: "apparel",
      basePrice: 150000,
      leadTimeDays: "7–12 hari kerja (min. 12 pcs)",
      materials: [
        { id: "american-pendek", name: "American Drill (Lengan Pendek)", extraPrice: 0 },
        { id: "american-panjang", name: "American Drill (Lengan Panjang)", extraPrice: 10000 },
        { id: "japan-pendek", name: "Japan Drill (Lengan Pendek)", extraPrice: 10000 },
        { id: "japan-panjang", name: "Japan Drill (Lengan Panjang)", extraPrice: 20000 },
      ],
      sizes: APPAREL_SIZES_10K,
    },
    {
      id: "bendera",
      name: "Bendera",
      sizeType: "flag",
      basePrice: 65000,
      leadTimeDays: "3–5 hari kerja",
      materials: [
        {
          id: "kain-tc",
          name: "Bahan TC",
          extraPrice: 0,
          sizePrices: {
            "70x100 cm": 65000,
            "100x100 cm": 75000,
            "100x150 cm": 125000,
            "100x200 cm": 135000,
            "100x300 cm": 180000,
          },
        },
        {
          id: "kain-satin",
          name: "Bahan Satin",
          extraPrice: 40000,
          sizePrices: {
            "70x100 cm": 105000,
            "100x100 cm": 115000,
            "100x150 cm": 150000,
            "100x200 cm": 200000,
            "100x300 cm": 300000,
          },
        },
      ],
      sizes: [
        { label: "70x100 cm", extraPrice: 0 },
        { label: "100x100 cm", extraPrice: 10000 },
        { label: "100x150 cm", extraPrice: 60000 },
        { label: "100x200 cm", extraPrice: 70000 },
        { label: "100x300 cm", extraPrice: 115000 },
      ],
    },
  ],
  printMethods: [
    { id: "standard-included", name: "Sesuai Paket Standar Pricelist", extraPrice: 0 },
    { id: "lengan-panjang", name: "Upgrade Lengan Panjang (+10rb Kaos/Polo)", extraPrice: 10000 },
    { id: "rib-karet", name: "Rib Karet Lengan (+10rb)", extraPrice: 10000 },
    { id: "raglan", name: "Pola Raglan / Lengan Panjang Jersey (+15rb)", extraPrice: 15000 },
    { id: "pecah-pola", name: "Pecah Pola Jersey (+20rb)", extraPrice: 20000 },
  ],
  printPositions: [
    { id: "pakai-nama", name: "Pakai Nama / Name Tag (+10rb)", extraPrice: 10000 },
    { id: "celana-nonprint", name: "Setelan Celana Non-Print Jersey (+25rb)", extraPrice: 25000 },
    { id: "celana-print", name: "Setelan Celana Full Print Jersey (+50rb)", extraPrice: 50000 },
    { id: "logo-3d-tatami", name: "Logo 3D Tatami (+25rb)", extraPrice: 25000 },
    { id: "logo-3d-rubber", name: "Logo 3D Rubber / TPU Hologram (+30rb)", extraPrice: 30000 },
  ],
  discountTiers: [],
};

export function calculateCustomQuote(params: {
  config: CustomPricingConfig;
  productId: string;
  materialId: string;
  printMethodId: string;
  positionIds: string[];
  sizeQuantities: Record<string, number>;
}) {
  const product =
    params.config.products.find((p) => p.id === params.productId) ??
    params.config.products[0];
  const material =
    product.materials.find((m) => m.id === params.materialId) ??
    product.materials[0];
  const printMethod =
    params.config.printMethods.find((m) => m.id === params.printMethodId) ??
    params.config.printMethods[0];

  const selectedPositions =
    product.sizeType === "flag"
      ? []
      : params.config.printPositions.filter((pos) =>
          params.positionIds.includes(pos.id)
        );

  const printMethodCost = product.sizeType === "flag" ? 0 : printMethod.extraPrice;
  const positionsCost = selectedPositions.reduce(
    (sum, p) => sum + p.extraPrice,
    0
  );

  // Calculate totalQty first so qtyTiers can resolve the exact tier unit price
  let totalQty = 0;
  for (const s of product.sizes) {
    totalQty += Math.max(0, Math.floor(params.sizeQuantities[s.label] ?? 0));
  }

  let materialUnitBase = product.basePrice + (material?.extraPrice ?? 0);
  if (material?.qtyTiers && material.qtyTiers.length > 0) {
    const sortedMatTiers = [...material.qtyTiers].sort(
      (a, b) => b.minQty - a.minQty
    );
    const matchedMatTier = sortedMatTiers.find(
      (t) => Math.max(1, totalQty) >= t.minQty
    );
    if (matchedMatTier) {
      materialUnitBase = matchedMatTier.unitPrice;
    }
  }

  const baseUnitPrice = materialUnitBase + printMethodCost + positionsCost;

  let subtotalBeforeDiscount = 0;
  const sizeBreakdown: { label: string; qty: number; unitPrice: number }[] = [];

  for (const s of product.sizes) {
    const qty = Math.max(0, Math.floor(params.sizeQuantities[s.label] ?? 0));
    if (qty > 0) {
      const exactSizePrice = material?.sizePrices?.[s.label];
      const unitPrice =
        typeof exactSizePrice === "number"
          ? exactSizePrice
          : baseUnitPrice + s.extraPrice;
      subtotalBeforeDiscount += unitPrice * qty;
      sizeBreakdown.push({
        label: s.label,
        qty,
        unitPrice,
      });
    }
  }

  // Optional global discount tiers (if configured in /admin/custom)
  const sortedTiers = [...params.config.discountTiers].sort(
    (a, b) => b.minQty - a.minQty
  );
  const matchedTier = sortedTiers.find((t) => totalQty >= t.minQty);
  const discountPercent = matchedTier?.discountPercent ?? 0;
  const discountAmount = Math.round(
    (subtotalBeforeDiscount * discountPercent) / 100
  );
  const finalTotal = subtotalBeforeDiscount - discountAmount;
  const avgUnitPrice = totalQty > 0 ? Math.round(finalTotal / totalQty) : baseUnitPrice;

  return {
    product,
    material,
    printMethod,
    selectedPositions,
    baseUnitPrice,
    totalQty,
    sizeBreakdown,
    subtotalBeforeDiscount,
    discountPercent,
    discountAmount,
    finalTotal,
    avgUnitPrice,
  };
}
