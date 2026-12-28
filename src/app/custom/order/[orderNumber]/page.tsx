import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomOrderTrackerClient } from "@/components/custom/CustomOrderTrackerClient";

export const metadata: Metadata = {
  title: "Lacak Pesanan Custom | STANMORE",
  description: "Pantau progres produksi pesanan custom STANMORE.",
};

export default function CustomOrderTrackPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap pt-32 pb-24 min-h-[70vh] flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CustomOrderTrackerClient />
    </Suspense>
  );
}
