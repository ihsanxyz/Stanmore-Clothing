import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

const UpdateCustomOrderSchema = z.object({
  status: z
    .enum([
      "MENUNGGU_KONFIRMASI",
      "KONFIRMASI_DESAIN_DP",
      "PRODUKSI",
      "QUALITY_CONTROL",
      "SELESAI",
      "DIBATALKAN",
    ])
    .optional(),
  adminNote: z.string().nullable().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "ID order tidak valid" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = UpdateCustomOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data update tidak valid" },
        { status: 400 }
      );
    }

    const order = await prisma.customOrder.update({
      where: { id: orderId },
      data: parsed.data,
    });

    return NextResponse.json({ order });
  } catch (err) {
    console.error("Admin custom order PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui progres pesanan" },
      { status: 500 }
    );
  }
}
