import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

const VariantUpdateSchema = z.object({
  id: z.number().int().positive().optional(),
  size: z.string().min(1),
  color: z.string().min(1),
  colorHex: z.string().nullable().optional(),
  price: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  sku: z.string().min(1),
});

const ImageUpdateSchema = z.object({
  id: z.number().int().positive().optional(),
  url: z.string().min(1),
  alt: z.string().nullable().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
});

const UpdateProductSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  description: z.string().nullable().optional(),
  categoryId: z.number().int().positive().optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  variants: z.array(VariantUpdateSchema).optional(),
  images: z.array(ImageUpdateSchema).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "ID produk tidak valid" }, { status: 400 });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: { select: { id: true, name: true } },
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (err) {
    console.error("Admin product GET error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail produk" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "ID produk tidak valid" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = UpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data produk tidak valid" },
        { status: 400 }
      );
    }

    const { variants, images, ...productFields } = parsed.data;

    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: productId },
        data: productFields,
      });

      // Sync variants if provided
      if (variants !== undefined) {
        const keepIds = variants
          .map((v) => v.id)
          .filter((vid): vid is number => typeof vid === "number");

        // Delete variants removed in UI (unless referenced in orders)
        const existingVariants = await tx.productVariant.findMany({
          where: { productId },
          select: { id: true },
        });
        const toDeleteIds = existingVariants
          .map((v) => v.id)
          .filter((vid) => !keepIds.includes(vid));

        if (toDeleteIds.length > 0) {
          const usedInOrders = await tx.orderItem.count({
            where: { variantId: { in: toDeleteIds } },
          });
          if (usedInOrders > 0) {
            throw new Error(
              "Varian yang sudah pernah dipesan tidak bisa dihapus (silakan ubah stoknya menjadi 0 saja)."
            );
          }
          await tx.productVariant.deleteMany({
            where: { id: { in: toDeleteIds } },
          });
        }

        for (const v of variants) {
          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                size: v.size.trim(),
                color: v.color.trim(),
                colorHex: v.colorHex ?? "#0a0a0a",
                price: v.price,
                stock: v.stock,
                sku: v.sku.trim(),
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId,
                size: v.size.trim(),
                color: v.color.trim(),
                colorHex: v.colorHex ?? "#0a0a0a",
                price: v.price,
                stock: v.stock,
                sku: v.sku.trim(),
              },
            });
          }
        }
      }

      // Sync images if provided
      if (images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId } });
        if (images.length > 0) {
          await tx.productImage.createMany({
            data: images.map((img, idx) => ({
              productId,
              url: img.url.trim(),
              alt: img.alt ?? updated.name,
              sortOrder: idx,
            })),
          });
        }
      }

      return tx.product.findUnique({
        where: { id: productId },
        include: {
          category: { select: { id: true, name: true } },
          variants: { orderBy: { id: "asc" } },
          images: { orderBy: { sortOrder: "asc" } },
        },
      });
    });

    return NextResponse.json({ product });
  } catch (err) {
    console.error("Admin product PATCH error:", err);
    const message =
      err instanceof Error ? err.message : "Gagal memperbarui produk";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "ID produk tidak valid" }, { status: 400 });
  }

  try {
    await prisma.product.delete({ where: { id: productId } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin product DELETE error:", err);
    return NextResponse.json(
      {
        error:
          "Produk yang sudah memiliki riwayat pesanan tidak bisa dihapus (nonaktifkan Published saja).",
      },
      { status: 400 }
    );
  }
}
