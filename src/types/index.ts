// ─── Product types ───────────────────────────────────────────────────────────

export type ProductWithDetails = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  categoryId: number;
  published: boolean;
  featured: boolean;
  category: { id: number; name: string; slug: string };
  variants: ProductVariantInfo[];
  images: ProductImageInfo[];
};

export type ProductVariantInfo = {
  id: number;
  size: string;
  color: string;
  colorHex: string | null;
  price: number;
  stock: number;
  sku: string;
};

export type ProductImageInfo = {
  id: number;
  url: string;
  alt: string | null;
  sortOrder: number;
};

// ─── Cart types ──────────────────────────────────────────────────────────────

export type CartItemWithProduct = {
  id: number;
  quantity: number;
  variant: ProductVariantInfo & {
    product: {
      id: number;
      name: string;
      slug: string;
      images: ProductImageInfo[];
    };
  };
};

// ─── Order types ─────────────────────────────────────────────────────────────

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "EXPIRED"
  | "REFUNDED";
