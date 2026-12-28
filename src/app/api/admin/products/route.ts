import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

const VariantInputSchema = z.object({
  size: z.string().min(1, "Ukuran wajib diisi"),
  color: z.string().min(1, "Warna wajib diisi"),
  colorHex: z.string().nullable().optional(),
  price: z.number().int().nonnegative("Harga tidak boleh negatif"),
  stock: z.number().int().nonnegative("Stok tidak boleh negatif"),
  sku: z.string().min(1, "SKU wajib diisi"),
});

const ImageInputSchema = z.object({
  url: z.string().min(1, "URL/foto wajib diisi"),
  alt: z.string().nullable().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
});

const CreateProductSchema = z.object({
  name: z.string().min(2, "Nama produk minimal 2 karakter"),
  slug: z.string().min(2, "Slug minimal 2 karakter"),
  description: z.string().optional().default(""),
  categoryId: z.number().int().positive("Kategori harus dipilih"),
  published: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  variants: z.array(VariantInputSchema).optional().default([]),
  images: z.array(ImageInputSchema).optional().default([]),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        published: true,
        featured: true,
        category: { select: { name: true } },
        _count: { select: { variants: true } },
        variants: { select: { price: true, stock: true } },
      },
    });

    return NextResponse.json({ products });
  } catch (err) {
    console.error("Admin products GET error:", err);
    return NextResponse.json(
      { error: "Gagal memuat produk" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = CreateProductSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ??
        "Data produk tidak valid";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name: parsed.data.name.trim(),
        slug: parsed.data.slug.trim().toLowerCase(),
        description: parsed.data.description,
        categoryId: parsed.data.categoryId,
        published: parsed.data.published,
        featured: parsed.data.featured,
        ...(parsed.data.variants.length > 0
          ? {
              variants: {
                create: parsed.data.variants.map((v) => ({
                  size: v.size.trim(),
                  color: v.color.trim(),
                  colorHex: v.colorHex ?? "#0a0a0a",
                  price: v.price,
                  stock: v.stock,
                  sku: v.sku.trim(),
                })),
              },
            }
          : {}),
        ...(parsed.data.images.length > 0
          ? {
              images: {
                create: parsed.data.images.map((img, idx) => ({
                  url: img.url.trim(),
                  alt: img.alt ?? parsed.data.name.trim(),
                  sortOrder: img.sortOrder ?? idx,
                })),
              },
            }
          : {}),
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Admin products POST error:", err);
    return NextResponse.json(
      { error: "Gagal membuat produk. Pastikan slug dan SKU unik." },
      { status: 500 }
    );
  }
}
