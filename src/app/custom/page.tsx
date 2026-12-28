import { Suspense } from "react";
import type { Metadata } from "next";
import { getCustomPricingConfig } from "@/lib/custom-pricing-server";
import { CustomCalculatorClient } from "@/components/custom/CustomCalculatorClient";

export const metadata: Metadata = {
  title: "Custom Order & Kalkulator Harga | STANMORE",
  description:
    "Pesan custom kaos, hoodie, jersey, jacket, polo, workshirt, dan bendera dengan kalkulator harga otomatis.",
};

async function CustomOrderLoader() {
  const config = await getCustomPricingConfig();
  return <CustomCalculatorClient config={config} />;
}

export default function CustomOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap pt-32 pb-24">
          <p className="text-sm text-[var(--p-muted)]">
            Memuat kalkulator custom order...
          </p>
        </div>
      }
    >
      <CustomOrderLoader />
    </Suspense>
  );
}
