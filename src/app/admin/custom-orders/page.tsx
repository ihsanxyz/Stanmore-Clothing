"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

type CustomOrderRow = {
  id: number;
  orderNumber: string;
  customerName: string;
  whatsapp: string;
  productName: string;
  materialName: string;
  printMethod: string;
  printPositions: string | null;
  sizeBreakdown: { label: string; qty: number }[];
  totalQty: number;
  estimatedTotal: number;
  designLink: string | null;
  notes: string | null;
  adminNote: string | null;
  status: string;
  createdAt: string;
};

const STATUS_OPTIONS = [
  { value: "MENUNGGU_KONFIRMASI", label: "Menunggu Konfirmasi" },
  { value: "KONFIRMASI_DESAIN_DP", label: "Desain & DP" },
  { value: "PRODUKSI", label: "Proses Produksi" },
  { value: "QUALITY_CONTROL", label: "Quality Control" },
  { value: "SELESAI", label: "Selesai / Dikirim" },
  { value: "DIBATALKAN", label: "Dibatalkan" },
];

export default function AdminCustomOrdersPage() {
  const [orders, setOrders] = useState<CustomOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [noteEdits, setNoteEdits] = useState<Record<number, string>>({});

  const loadOrders = () => {
    setLoading(true);
    const qs = filterStatus !== "ALL" ? `?status=${filterStatus}` : "";
    fetch(`/api/admin/custom-orders${qs}`)
      .then((r) => r.json())
      .then((d) => {
        const list = (d.orders ?? []) as CustomOrderRow[];
        setOrders(list);
        const notesMap: Record<number, string> = {};
        for (const o of list) {
          notesMap[o.id] = o.adminNote ?? "";
        }
        setNoteEdits(notesMap);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const updateOrder = async (
    orderId: number,
    payload: { status?: string; adminNote?: string }
  ) => {
    setSavingId(orderId);
    try {
      const res = await fetch(`/api/admin/custom-orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
      }
    } catch {
      // ignore
    }
    setSavingId(null);
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          Custom Production
        </p>
        <h1 className="text-2xl">Custom Orders</h1>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterStatus("ALL")}
          className={`px-3 py-1.5 text-xs tracking-wider uppercase cursor-pointer whitespace-nowrap transition-colors ${
            filterStatus === "ALL"
              ? "bg-[var(--p-ink)] text-[var(--p-bg)]"
              : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
          }`}
          style={{ borderRadius: "var(--radius-sm)" }}
        >
          Semua
        </button>
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(s.value)}
            className={`px-3 py-1.5 text-xs tracking-wider uppercase cursor-pointer whitespace-nowrap transition-colors ${
              filterStatus === s.value
                ? "bg-[var(--p-ink)] text-[var(--p-bg)]"
                : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <p className="text-sm text-[var(--p-muted)] py-10 text-center">
          Belum ada pesanan custom masuk.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {orders.map((order) => {
            const waText = encodeURIComponent(
              `Halo Kak ${order.customerName}, kami dari Admin STANMORE ingin mengonfirmasi pesanan custom *${order.orderNumber}* (${order.productName}, ${order.totalQty} pcs, estimasi ${formatPrice(order.estimatedTotal)}).`
            );

            return (
              <div
                key={order.id}
                className="bg-[var(--p-surface)] p-6 border border-white/10 flex flex-col gap-4"
                style={{ borderRadius: "var(--radius-md)" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                  <div>
                    <p className="text-xs tracking-wider uppercase text-[var(--p-accent)] mb-1">
                      {order.orderNumber} &bull;{" "}
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <h2 className="text-lg font-medium">{order.customerName}</h2>
                    <p className="text-xs text-[var(--p-muted)] mt-0.5">
                      WA: {order.whatsapp}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`https://wa.me/${order.whatsapp}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary text-xs min-h-[38px] px-4 py-2"
                    >
                      Hubungi Pembeli via WA &rarr;
                    </a>
                    <select
                      value={order.status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrder(order.id, { status: e.target.value })
                      }
                      className="bg-[var(--p-bg)] text-[var(--p-ink)] text-xs px-3 py-2 border border-white/15 cursor-pointer disabled:opacity-50"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-[var(--p-muted)] uppercase mb-1">
                      Spesifikasi
                    </p>
                    <p className="text-sm font-medium">{order.productName}</p>
                    <p className="text-[var(--p-muted)]">{order.materialName}</p>
                    <p className="text-[var(--p-muted)]">{order.printMethod}</p>
                    {order.printPositions && (
                      <p className="text-[var(--p-muted)]">
                        Titik: {order.printPositions}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-[var(--p-muted)] uppercase mb-1">
                      Ukuran &amp; Estimasi
                    </p>
                    <p className="text-sm font-medium tabular-nums">
                      {order.totalQty} pcs &bull;{" "}
                      {formatPrice(order.estimatedTotal)}
                    </p>
                    <p className="text-[var(--p-muted)] mt-1">
                      {Array.isArray(order.sizeBreakdown)
                        ? order.sizeBreakdown
                            .map((s) => `${s.label}: ${s.qty}`)
                            .join(", ")
                        : "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[var(--p-muted)] uppercase mb-1">
                      Desain &amp; Catatan Pembeli
                    </p>
                    {order.designLink && (
                      <a
                        href={order.designLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--p-accent)] underline block truncate mb-1"
                      >
                        {order.designLink}
                      </a>
                    )}
                    <p className="text-[var(--p-muted)]">
                      {order.notes || "Tidak ada catatan."}
                    </p>
                  </div>
                </div>

                {/* Admin progress note */}
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/5">
                  <input
                    type="text"
                    value={noteEdits[order.id] ?? ""}
                    onChange={(e) =>
                      setNoteEdits((prev) => ({
                        ...prev,
                        [order.id]: e.target.value,
                      }))
                    }
                    placeholder="Catatan progres untuk pembeli (tampil di halaman lacak)..."
                    className="admin-input flex-1 text-xs"
                  />
                  <button
                    type="button"
                    disabled={savingId === order.id}
                    onClick={() =>
                      updateOrder(order.id, {
                        adminNote: noteEdits[order.id] ?? "",
                      })
                    }
                    className="btn btn-secondary text-xs shrink-0"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
