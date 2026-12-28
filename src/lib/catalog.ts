import { prisma } from "@/lib/prisma";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import type { ProductWithDetails } from "@/types";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  variants: {
    orderBy: { id: "asc" as const },
    select: {
      id: true,
      size: true,
      color: true,
      colorHex: true,
      price: true,
      stock: true,
      sku: true,
    },
  },
  images: {
    orderBy: { sortOrder: "asc" as const },
    select: { id: true, url: true, alt: true, sortOrder: true },
  },
};

export async function getCategories() {
  if (!process.env.DATABASE_URL) {
    return CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
    }));
  }

  try {
    const rows = await prisma.category.findMany({
      orderBy: { id: "asc" },
      select: { id: true, name: true, slug: true, description: true },
    });
    return rows.length > 0
      ? rows
      : CATEGORIES.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
        }));
  } catch {
    return CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
    }));
  }
}

export async function getPublishedProducts(): Promise<ProductWithDetails[]> {
  if (!process.env.DATABASE_URL) return PRODUCTS;

  try {
    const rows = await prisma.product.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { id: "asc" }],
      include: productInclude,
    });
    return rows;
  } catch {
    return PRODUCTS;
  }
}

export async function getFeaturedProducts(
  limit = 3
): Promise<ProductWithDetails[]> {
  if (!process.env.DATABASE_URL) {
    return PRODUCTS.filter((p) => p.featured).slice(0, limit);
  }

  try {
    const rows = await prisma.product.findMany({
      where: { published: true, featured: true },
      take: limit,
      orderBy: { id: "asc" },
      include: productInclude,
    });
    if (rows.length > 0) return rows;

    return await prisma.product.findMany({
      where: { published: true },
      take: limit,
      orderBy: { id: "asc" },
      include: productInclude,
    });
  } catch {
    return PRODUCTS.filter((p) => p.featured).slice(0, limit);
  }
}

export async function getProductBySlugFromDb(
  slug: string
): Promise<ProductWithDetails | null> {
  if (!process.env.DATABASE_URL) {
    return PRODUCTS.find((p) => p.slug === slug) ?? null;
  }

  try {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: productInclude,
    });
    if (!row || !row.published) return null;
    return row;
  } catch {
    return PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getRelatedProductsFromDb(
  product: ProductWithDetails
): Promise<ProductWithDetails[]> {
  if (!process.env.DATABASE_URL) {
    return PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  }

  try {
    return await prisma.product.findMany({
      where: { published: true, id: { not: product.id } },
      take: 3,
      orderBy: [{ featured: "desc" }, { id: "asc" }],
      include: productInclude,
    });
  } catch {
    return PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  }
}
