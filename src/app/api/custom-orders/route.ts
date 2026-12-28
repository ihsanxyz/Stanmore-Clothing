import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomPricingConfig } from "@/lib/custom-pricing-server";
import { calculateCustomQuote } from "@/lib/custom-pricing";
import {
  normalizeIndonesianWhatsApp,
  notifyAdminNewCustomOrder,
} from "@/lib/whatsapp-bot";

const CreateCustomOrderSchema = z.object({
  customerName: z.string().min(2, "Nama lengkap minimal 2 karakter"),
  whatsapp: z
    .string()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .max(20, "Nomor WhatsApp terlalu panjang"),
  productId: z.string().min(1),
  materialId: z.string().min(1),
  printMethodId: z.string().min(1),
  positionIds: z.array(z.string()).default([]),
  sizeQuantities: z.record(z.string(), z.number().int().min(0).max(9999)),
  designLink: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

function generateCustomOrderNumber(): string {
  const d = new Date();
  const y = d.getFullYear().toString().slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `CST-${y}${m}${day}-${rand}`;
}

export async function POST(request: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database belum terhubung" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = CreateCustomOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ??
        "Data pesanan custom tidak valid";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const data = parsed.data;
    const config = await getCustomPricingConfig();
    const quote = calculateCustomQuote({
      config,
      productId: data.productId,
      materialId: data.materialId,
      printMethodId: data.printMethodId,
      positionIds: data.positionIds,
      sizeQuantities: data.sizeQuantities,
    });

    if (quote.totalQty < 1) {
      return NextResponse.json(
        { error: "Masukkan minimal 1 pcs pada pilihan ukuran" },
        { status: 400 }
      );
    }

    const orderNumber = generateCustomOrderNumber();
    const normalizedWa = normalizeIndonesianWhatsApp(data.whatsapp);
    const positionsText =
      quote.selectedPositions.length > 0
        ? quote.selectedPositions.map((p) => p.name).join(", ")
        : null;

    const order = await prisma.customOrder.create({
      data: {
        orderNumber,
        customerName: data.customerName.trim(),
        whatsapp: normalizedWa,
        productId: quote.product.id,
        productName: quote.product.name,
        materialName: quote.material?.name ?? "-",
        printMethod: quote.printMethod.name,
        printPositions: positionsText,
        sizeBreakdown: quote.sizeBreakdown,
        totalQty: quote.totalQty,
        estimatedTotal: quote.finalTotal,
        designLink: data.designLink.trim() || null,
        notes: data.notes.trim() || null,
        status: "MENUNGGU_KONFIRMASI",
      },
    });

    await notifyAdminNewCustomOrder({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      whatsapp: order.whatsapp,
      productName: order.productName,
      materialName: order.materialName,
      totalQty: order.totalQty,
      estimatedTotal: order.estimatedTotal,
    });

    return NextResponse.json(
      {
        orderNumber: order.orderNumber,
        status: order.status,
        estimatedTotal: order.estimatedTotal,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create custom order error:", err);
    return NextResponse.json(
      { error: "Gagal membuat pesanan custom" },
      { status: 500 }
    );
  }
}
