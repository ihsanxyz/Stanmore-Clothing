import type { ProductWithDetails } from "@/types";

export const CATEGORIES = [
  { id: 1, name: "Tees", slug: "tees", description: "280gsm heavyweight combed cotton." },
  { id: 2, name: "Hoodies", slug: "hoodies", description: "420gsm French terry, boxy drop-shoulder cut." },
  { id: 3, name: "Pants", slug: "pants", description: "Structured ripstop & heavy twill." },
  { id: 4, name: "Accessories", slug: "accessories", description: "Everyday streetwear essentials." },
] as const;

export const PRODUCTS: ProductWithDetails[] = [
  {
    id: 1,
    name: "Oversized Graphic Tee",
    slug: "oversized-graphic-tee",
    description:
      "Kaos potongan oversized dengan bahan 280gsm heavyweight combed cotton. Jahitan rantai pada bahu dan kerah rib tebal yang tidak mudah melar.",
    categoryId: 1,
    published: true,
    featured: true,
    category: { id: 1, name: "Tees", slug: "tees" },
    images: [
      {
        id: 1,
        url: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80&auto=format",
        alt: "Oversized Graphic Tee in Black",
        sortOrder: 0,
      },
      {
        id: 2,
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80&auto=format",
        alt: "Oversized Graphic Tee in White",
        sortOrder: 1,
      },
      {
        id: 3,
        url: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=900&q=80&auto=format",
        alt: "Oversized Graphic Tee back detail",
        sortOrder: 2,
      },
    ],
    variants: [
      { id: 101, size: "S", color: "Black", colorHex: "#0a0a0a", price: 349000, stock: 12, sku: "STM-OGT-BLK-S" },
      { id: 102, size: "M", color: "Black", colorHex: "#0a0a0a", price: 349000, stock: 18, sku: "STM-OGT-BLK-M" },
      { id: 103, size: "L", color: "Black", colorHex: "#0a0a0a", price: 349000, stock: 15, sku: "STM-OGT-BLK-L" },
      { id: 104, size: "XL", color: "Black", colorHex: "#0a0a0a", price: 349000, stock: 8, sku: "STM-OGT-BLK-XL" },
      { id: 105, size: "S", color: "White", colorHex: "#fafafa", price: 349000, stock: 10, sku: "STM-OGT-WHT-S" },
      { id: 106, size: "M", color: "White", colorHex: "#fafafa", price: 349000, stock: 14, sku: "STM-OGT-WHT-M" },
      { id: 107, size: "L", color: "White", colorHex: "#fafafa", price: 349000, stock: 9, sku: "STM-OGT-WHT-L" },
      { id: 108, size: "XL", color: "White", colorHex: "#fafafa", price: 349000, stock: 5, sku: "STM-OGT-WHT-XL" },
    ],
  },
  {
    id: 2,
    name: "Essential Boxy Hoodie",
    slug: "essential-hoodie",
    description:
      "Hoodie boxy berbahan 420gsm French terry dengan tudung dua lapis tanpa tali. Nyaman dipakai harian dan mempertahankan struktur bahu.",
    categoryId: 2,
    published: true,
    featured: true,
    category: { id: 2, name: "Hoodies", slug: "hoodies" },
    images: [
      {
        id: 4,
        url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=80&auto=format",
        alt: "Essential Boxy Hoodie in Black",
        sortOrder: 0,
      },
      {
        id: 5,
        url: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&q=80&auto=format",
        alt: "Essential Boxy Hoodie in Charcoal",
        sortOrder: 1,
      },
    ],
    variants: [
      { id: 201, size: "M", color: "Black", colorHex: "#0a0a0a", price: 499000, stock: 10, sku: "STM-EBH-BLK-M" },
      { id: 202, size: "L", color: "Black", colorHex: "#0a0a0a", price: 499000, stock: 14, sku: "STM-EBH-BLK-L" },
      { id: 203, size: "XL", color: "Black", colorHex: "#0a0a0a", price: 499000, stock: 6, sku: "STM-EBH-BLK-XL" },
      { id: 204, size: "M", color: "Charcoal", colorHex: "#2e2e2e", price: 499000, stock: 9, sku: "STM-EBH-CHR-M" },
      { id: 205, size: "L", color: "Charcoal", colorHex: "#2e2e2e", price: 499000, stock: 11, sku: "STM-EBH-CHR-L" },
    ],
  },
  {
    id: 3,
    name: "Cargo Jogger Pants",
    slug: "cargo-jogger-pants",
    description:
      "Celana kargo berbahan cotton ripstop 260gsm dengan enam saku fungsional dan adjuster di bagian pergelangan kaki.",
    categoryId: 3,
    published: true,
    featured: true,
    category: { id: 3, name: "Pants", slug: "pants" },
    images: [
      {
        id: 6,
        url: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=900&q=80&auto=format",
        alt: "Cargo Jogger Pants in Black",
        sortOrder: 0,
      },
      {
        id: 7,
        url: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=900&q=80&auto=format",
        alt: "Cargo Jogger Pants fit view",
        sortOrder: 1,
      },
    ],
    variants: [
      { id: 301, size: "S", color: "Black", colorHex: "#0a0a0a", price: 549000, stock: 8, sku: "STM-CJP-BLK-S" },
      { id: 302, size: "M", color: "Black", colorHex: "#0a0a0a", price: 549000, stock: 15, sku: "STM-CJP-BLK-M" },
      { id: 303, size: "L", color: "Black", colorHex: "#0a0a0a", price: 549000, stock: 12, sku: "STM-CJP-BLK-L" },
      { id: 304, size: "XL", color: "Black", colorHex: "#0a0a0a", price: 549000, stock: 7, sku: "STM-CJP-BLK-XL" },
    ],
  },
  {
    id: 4,
    name: "Crimson Stamp Heavy Tee",
    slug: "crimson-stamp-heavy-tee",
    description:
      "Kaos 280gsm edisi perdana dengan sablon plastisol merah di bagian dada. Potongan boxy dengan panjang sedikit cropped.",
    categoryId: 1,
    published: true,
    featured: false,
    category: { id: 1, name: "Tees", slug: "tees" },
    images: [
      {
        id: 8,
        url: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900&q=80&auto=format",
        alt: "Crimson Stamp Heavy Tee in Black",
        sortOrder: 0,
      },
      {
        id: 9,
        url: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=900&q=80&auto=format",
        alt: "Crimson Stamp Heavy Tee in White",
        sortOrder: 1,
      },
    ],
    variants: [
      { id: 401, size: "S", color: "Black", colorHex: "#0a0a0a", price: 369000, stock: 10, sku: "STM-CSH-BLK-S" },
      { id: 402, size: "M", color: "Black", colorHex: "#0a0a0a", price: 369000, stock: 16, sku: "STM-CSH-BLK-M" },
      { id: 403, size: "L", color: "Black", colorHex: "#0a0a0a", price: 369000, stock: 14, sku: "STM-CSH-BLK-L" },
      { id: 404, size: "M", color: "White", colorHex: "#fafafa", price: 369000, stock: 9, sku: "STM-CSH-WHT-M" },
      { id: 405, size: "L", color: "White", colorHex: "#fafafa", price: 369000, stock: 12, sku: "STM-CSH-WHT-L" },
    ],
  },
  {
    id: 5,
    name: "Wide Twill Work Pants",
    slug: "wide-twill-work-pants",
    description:
      "Celana kerja potongan lebar berbahan heavy cotton twill 320gsm. Dilengkapi double-knee reinforcement dan jahitan kontras.",
    categoryId: 3,
    published: true,
    featured: false,
    category: { id: 3, name: "Pants", slug: "pants" },
    images: [
      {
        id: 10,
        url: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=900&q=80&auto=format",
        alt: "Wide Twill Work Pants in Charcoal",
        sortOrder: 0,
      },
    ],
    variants: [
      { id: 501, size: "M", color: "Charcoal", colorHex: "#2e2e2e", price: 579000, stock: 9, sku: "STM-WTW-CHR-M" },
      { id: 502, size: "L", color: "Charcoal", colorHex: "#2e2e2e", price: 579000, stock: 11, sku: "STM-WTW-CHR-L" },
      { id: 503, size: "XL", color: "Charcoal", colorHex: "#2e2e2e", price: 579000, stock: 4, sku: "STM-WTW-CHR-XL" },
    ],
  },
  {
    id: 6,
    name: "Stanmore Structured Cap",
    slug: "stanmore-structured-cap",
    description:
      "Topi 6-panel berbahan heavy canvas dengan bordir logo Stanmore di bagian depan dan pengait strap besi di belakang.",
    categoryId: 4,
    published: true,
    featured: false,
    category: { id: 4, name: "Accessories", slug: "accessories" },
    images: [
      {
        id: 11,
        url: "https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=900&q=80&auto=format",
        alt: "Stanmore Structured Cap in Black",
        sortOrder: 0,
      },
    ],
    variants: [
      { id: 601, size: "OS", color: "Black", colorHex: "#0a0a0a", price: 229000, stock: 25, sku: "STM-CAP-BLK-OS" },
    ],
  },
];

export function getProductBySlug(slug: string): ProductWithDetails | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: ProductWithDetails): ProductWithDetails[] {
  return PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
}
