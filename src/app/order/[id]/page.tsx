import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/components/order/OrderConfirmationClient";

export const metadata: Metadata = {
  title: "Order Confirmation | STANMORE",
};

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap pt-32 pb-24">
          <p className="text-sm text-[var(--p-muted)]">Memuat detail pesanan...</p>
        </div>
      }
    >
      <OrderConfirmationClient />
    </Suspense>
  );
}
