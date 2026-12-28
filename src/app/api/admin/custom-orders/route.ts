import { NextResponse } from "next/server";
import type { CustomOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

const VALID_STATUSES: CustomOrderStatus[] = [
  "MENUNGGU_KONFIRMASI",
  "KONFIRMASI_DESAIN_DP",
  "PRODUKSI",
  "QUALITY_CONTROL",
  "SELESAI",
  "DIBATALKAN",
];

export async function GET(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const status = VALID_STATUSES.includes(statusParam as CustomOrderStatus)
      ? (statusParam as CustomOrderStatus)
      : undefined;

    const orders = await prisma.customOrder.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Admin custom orders GET error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar custom order" },
      { status: 500 }
    );
  }
}
