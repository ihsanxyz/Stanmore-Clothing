"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

type OrderRow = {
  id: number;
  orderNumber: string;
  total: number;
  status: string;
  createdAt: string;
  user: { name: string | null; email: string };
  payment: { method: string | null; status: string } | null;
  _count: { items: number };
};

const STATUS_OPTIONS = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [updating, setUpdating] = useState<number | null>(null);

  const loadOrders = () => {
    setLoading(true);
    const qs = filterStatus !== "ALL" ? `?status=${filterStatus}` : "";
    fetch(`/api/admin/orders${qs}`)
      .then((r) => r.json())
      .then((data) => setOrders(data.orders ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const updateStatus = async (orderId: number, newStatus: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: newStatus } : o
          )
        );
      }
    } catch {
      // silent
    }
    setUpdating(null);
  };

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          Manage
        </p>
        <h1 className="text-2xl">Orders</h1>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {["ALL", ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-xs tracking-wider uppercase cursor-pointer whitespace-nowrap transition-colors ${
              filterStatus === s
                ? "bg-[var(--p-ink)] text-[var(--p-bg)]"
                : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            {s === "ALL" ? "Semua" : s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <p className="text-sm text-[var(--p-muted)] py-10 text-center">
          Belum ada pesanan{filterStatus !== "ALL" ? ` dengan status ${filterStatus}` : ""}.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Order
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Pelanggan
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Items
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Total
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Pembayaran
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Status
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="py-3 font-medium">{order.orderNumber}</td>
                  <td className="py-3">
                    <p>{order.user.name ?? "Guest"}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      {order.user.email}
                    </p>
                  </td>
                  <td className="py-3">{order._count.items}</td>
                  <td className="py-3">{formatPrice(order.total)}</td>
                  <td className="py-3">
                    <span className="text-xs text-[var(--p-muted)]">
                      {order.payment?.method ?? "-"}
                    </span>
                  </td>
                  <td className="py-3">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      disabled={updating === order.id}
                      className="bg-[var(--p-surface)] text-[var(--p-ink)] text-xs px-2 py-1 border border-white/10 cursor-pointer disabled:opacity-50"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-xs text-[var(--p-muted)]">
                    {new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
