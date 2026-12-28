import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await params;
  const code = orderNumber.trim().toUpperCase();

  try {
    const order = await prisma.customOrder.findUnique({
      where: { orderNumber: code },
      select: {
        orderNumber: true,
        customerName: true,
        productName: true,
        materialName: true,
        printMethod: true,
        printPositions: true,
        sizeBreakdown: true,
        totalQty: true,
        estimatedTotal: true,
        status: true,
        adminNote: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan custom tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("Track custom order error:", err);
    return NextResponse.json(
      { error: "Gagal memuat status pesanan" },
      { status: 500 }
    );
  }
}
