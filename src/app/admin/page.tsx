"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

type DashboardStats = {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  recentOrders: {
    id: number;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user: { name: string | null; email: string };
  }[];
  ordersByStatus: Record<string, number>;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--p-muted)] mb-2">Database belum terhubung.</p>
        <p className="text-sm text-[var(--p-muted)]">
          Pastikan DATABASE_URL sudah diisi di file .env
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          Overview
        </p>
        <h1 className="text-2xl">Dashboard</h1>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard label="Total Pesanan" value={String(stats.totalOrders)} />
        <StatCard label="Pendapatan" value={formatPrice(stats.totalRevenue)} />
        <StatCard label="Pelanggan" value={String(stats.totalCustomers)} />
        <StatCard label="Produk" value={String(stats.totalProducts)} />
      </div>

      {/* Order status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div
          className="lg:col-span-1 bg-[var(--p-surface)] p-6"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h3 className="text-sm tracking-wider uppercase text-[var(--p-muted)] mb-4">
            Status Pesanan
          </h3>
          <div className="flex flex-col gap-3">
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className="text-sm">
                  <StatusBadge status={status} />
                </span>
                <span className="text-sm font-medium">{count}</span>
              </div>
            ))}
            {Object.keys(stats.ordersByStatus).length === 0 && (
              <p className="text-sm text-[var(--p-muted)]">Belum ada pesanan</p>
            )}
          </div>
        </div>

        {/* Recent orders */}
        <div
          className="lg:col-span-2 bg-[var(--p-surface)] p-6"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h3 className="text-sm tracking-wider uppercase text-[var(--p-muted)] mb-4">
            Pesanan Terbaru
          </h3>
          {stats.recentOrders.length > 0 ? (
            <div className="flex flex-col gap-3">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      {order.user.name ?? order.user.email}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{formatPrice(order.total)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--p-muted)]">Belum ada pesanan</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="bg-[var(--p-surface)] p-5"
      style={{ borderRadius: "var(--radius-md)" }}
    >
      <p className="text-xs tracking-wider uppercase text-[var(--p-muted)] mb-2">
        {label}
      </p>
      <p className="text-xl font-medium">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-500/20 text-yellow-400",
    PAID: "bg-green-500/20 text-green-400",
    PROCESSING: "bg-blue-500/20 text-blue-400",
    SHIPPED: "bg-purple-500/20 text-purple-400",
    DELIVERED: "bg-green-500/20 text-green-400",
    CANCELLED: "bg-red-500/20 text-red-400",
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] tracking-wider uppercase ${colors[status] ?? "bg-white/10 text-[var(--p-muted)]"}`}
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {status}
    </span>
  );
}
