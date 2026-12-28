"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatPrice } from "@/lib/utils";

type CustomOrderData = {
  orderNumber: string;
  customerName: string;
  productName: string;
  materialName: string;
  printMethod: string;
  printPositions: string | null;
  sizeBreakdown: { label: string; qty: number; unitPrice: number }[];
  totalQty: number;
  estimatedTotal: number;
  status: string;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};

const PROGRESS_STEPS = [
  { key: "MENUNGGU_KONFIRMASI", label: "Menunggu Konfirmasi" },
  { key: "KONFIRMASI_DESAIN_DP", label: "Desain & DP" },
  { key: "PRODUKSI", label: "Proses Produksi" },
  { key: "QUALITY_CONTROL", label: "Quality Control" },
  { key: "SELESAI", label: "Selesai / Dikirim" },
];

export function CustomOrderTrackerClient() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params.orderNumber;

  const [order, setOrder] = useState<CustomOrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = () => {
    setLoading(true);
    setError("");
    fetch(`/api/custom-orders/${encodeURIComponent(orderNumber)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Pesanan tidak ditemukan");
        setOrder(d.order);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Gagal memuat pesanan");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="wrap pt-32 pb-24 min-h-[70vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="wrap pt-32 pb-24 min-h-[70vh] max-w-2xl text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
          Tracking
        </p>
        <h1 className="text-3xl mb-4">Order #{orderNumber}</h1>
        <p className="text-sm text-[var(--p-muted)] mb-8">
          {error || "Pesanan custom tidak ditemukan."}
        </p>
        <Link href="/custom" className="btn btn-primary">
          Kembali ke Kalkulator Custom
        </Link>
      </div>
    );
  }

  const currentStepIdx = PROGRESS_STEPS.findIndex(
    (s) => s.key === order.status
  );
  const isCancelled = order.status === "DIBATALKAN";

  return (
    <div className="wrap pt-32 pb-24 min-h-[75vh] max-w-3xl">
      <div className="pb-8 border-b border-[var(--p-surface)] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Progres Pesanan Custom
          </p>
          <h1 className="text-3xl md:text-4xl">{order.orderNumber}</h1>
          <p className="text-sm text-[var(--p-muted)] mt-2">
            Atas nama <strong className="text-[var(--p-ink)]">{order.customerName}</strong>.
            Admin STANMORE akan menghubungi nomor WhatsApp Anda untuk konfirmasi desain &amp; pembayaran.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrder}
          className="btn btn-secondary text-xs"
        >
          Refresh Status
        </button>
      </div>

      {/* Progress Stepper */}
      <div
        className="bg-[var(--p-surface)] p-6 mt-8"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        {isCancelled ? (
          <div className="text-center py-4">
            <p className="text-sm font-medium text-[var(--p-accent)] uppercase tracking-wider">
              Pesanan Dibatalkan
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {PROGRESS_STEPS.map((step, idx) => {
              const done = idx <= currentStepIdx;
              const current = idx === currentStepIdx;
              return (
                <div
                  key={step.key}
                  className={`p-3 border ${
                    current
                      ? "border-[var(--p-accent)] bg-[var(--p-bg)]"
                      : done
                        ? "border-green-500/40 bg-[var(--p-bg)]/60"
                        : "border-white/10 opacity-45"
                  }`}
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <p className="text-[10px] tracking-widest uppercase text-[var(--p-muted)] mb-1">
                    Tahap 0{idx + 1}
                  </p>
                  <p
                    className={`text-xs font-medium ${
                      current
                        ? "text-[var(--p-accent)]"
                        : done
                          ? "text-green-400"
                          : "text-[var(--p-muted)]"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {order.adminNote && (
          <div className="mt-5 pt-4 border-t border-white/10">
            <p className="text-xs uppercase tracking-wider text-[var(--p-muted)] mb-1">
              Catatan dari Admin
            </p>
            <p className="text-sm text-[var(--p-ink)]">{order.adminNote}</p>
          </div>
        )}
      </div>

      {/* Order Summary */}
      <div
        className="bg-[var(--p-surface)] p-6 mt-6 flex flex-col gap-3 text-sm"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <h2 className="text-sm uppercase tracking-wider text-[var(--p-muted)] mb-1">
          Detail Pesanan
        </h2>
        <Row label="Produk" value={order.productName} />
        <Row label="Bahan" value={order.materialName} />
        <Row label="Teknik Cetak" value={order.printMethod} />
        {order.printPositions && (
          <Row label="Titik Cetak" value={order.printPositions} />
        )}
        <Row
          label="Rincian Ukuran"
          value={
            Array.isArray(order.sizeBreakdown)
              ? order.sizeBreakdown.map((s) => `${s.label} (${s.qty})`).join(", ")
              : "-"
          }
        />
        <Row label="Total Qty" value={`${order.totalQty} pcs`} />
        <div className="border-t border-white/10 pt-3 flex justify-between text-base font-medium">
          <span>Estimasi Total</span>
          <span className="tabular-nums">{formatPrice(order.estimatedTotal)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link href="/custom" className="btn btn-primary text-xs">
          Buat Custom Order Baru
        </Link>
        <Link href="/" className="btn btn-secondary text-xs">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[var(--p-muted)] shrink-0">{label}</span>
      <span className="text-[var(--p-ink)] text-right">{value}</span>
    </div>
  );
}
