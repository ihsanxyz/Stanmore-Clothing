import { NextResponse } from "next/server";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { prisma } from "@/lib/prisma";
import type { OrderStatus, PaymentStatus } from "@/types";

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    const orderId = String(payload.order_id ?? "");
    const statusCode = String(payload.status_code ?? "");
    const grossAmount = String(payload.gross_amount ?? "");
    const signatureKey = String(payload.signature_key ?? "");
    const transactionStatus = String(payload.transaction_status ?? "");
    const fraudStatus = String(payload.fraud_status ?? "");
    const paymentType = String(payload.payment_type ?? "");
    const transactionId = String(payload.transaction_id ?? "");

    if (!verifyMidtransSignature({ orderId, statusCode, grossAmount, signatureKey })) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    let paymentStatus: PaymentStatus = "PENDING";
    let orderStatus: OrderStatus = "PENDING";

    if (transactionStatus === "capture") {
      if (fraudStatus === "accept") {
        paymentStatus = "SUCCESS";
        orderStatus = "PAID";
      }
    } else if (transactionStatus === "settlement") {
      paymentStatus = "SUCCESS";
      orderStatus = "PAID";
    } else if (
      transactionStatus === "cancel" ||
      transactionStatus === "deny"
    ) {
      paymentStatus = "FAILED";
      orderStatus = "CANCELLED";
    } else if (transactionStatus === "expire") {
      paymentStatus = "EXPIRED";
      orderStatus = "CANCELLED";
    }

    if (process.env.DATABASE_URL) {
      const order = await prisma.order.findUnique({
        where: { orderNumber: orderId },
      });

      if (order) {
        await prisma.$transaction([
          prisma.order.update({
            where: { id: order.id },
            data: { status: orderStatus },
          }),
          prisma.payment.update({
            where: { orderId: order.id },
            data: {
              midtransId: transactionId || undefined,
              method: paymentType || undefined,
              status: paymentStatus,
              paidAt: paymentStatus === "SUCCESS" ? new Date() : null,
            },
          }),
        ]);
      }
    }

    return NextResponse.json({ received: true, orderId, paymentStatus });
  } catch (err) {
    console.error("Midtrans webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
