import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { getCustomPricingConfig } from "@/lib/custom-pricing-server";
import { DEFAULT_CUSTOM_PRICING } from "@/lib/custom-pricing";

const PricingConfigSchema = z.object({
  products: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        sizeType: z.enum(["apparel", "flag"]),
        basePrice: z.number().int().nonnegative(),
        leadTimeDays: z.string().min(1),
        materials: z.array(
          z.object({
            id: z.string().min(1),
            name: z.string().min(1),
            extraPrice: z.number().int().nonnegative(),
          })
        ),
        sizes: z.array(
          z.object({
            label: z.string().min(1),
            extraPrice: z.number().int().nonnegative(),
          })
        ),
      })
    )
    .min(1),
  printMethods: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      extraPrice: z.number().int().nonnegative(),
    })
  ),
  printPositions: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      extraPrice: z.number().int().nonnegative(),
    })
  ),
  discountTiers: z.array(
    z.object({
      minQty: z.number().int().positive(),
      discountPercent: z.number().int().min(0).max(90),
    })
  ),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const config = await getCustomPricingConfig();
  return NextResponse.json({ config });
}

export async function PUT(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    if (body?.reset === true) {
      await prisma.customConfig.upsert({
        where: { id: 1 },
        update: { data: DEFAULT_CUSTOM_PRICING },
        create: { id: 1, data: DEFAULT_CUSTOM_PRICING },
      });
      return NextResponse.json({ config: DEFAULT_CUSTOM_PRICING });
    }

    const parsed = PricingConfigSchema.safeParse(body?.config ?? body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Format konfigurasi harga tidak valid" },
        { status: 400 }
      );
    }

    await prisma.customConfig.upsert({
      where: { id: 1 },
      update: { data: parsed.data },
      create: { id: 1, data: parsed.data },
    });

    return NextResponse.json({ config: parsed.data });
  } catch (err) {
    console.error("Custom pricing PUT error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan harga custom" },
      { status: 500 }
    );
  }
}
