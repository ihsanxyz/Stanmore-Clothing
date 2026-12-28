"use client";

import { useEffect, useState } from "react";

type CustomerRow = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
  _count: { orders: number };
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((data) => setCustomers(data.customers ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          People
        </p>
        <h1 className="text-2xl">Customers</h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : customers.length === 0 ? (
        <p className="text-sm text-[var(--p-muted)] py-10 text-center">
          Belum ada pengguna terdaftar.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Nama
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Email
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Role
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Pesanan
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Bergabung
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="py-3 font-medium">
                    {user.name ?? "No name"}
                  </td>
                  <td className="py-3 text-[var(--p-muted)]">{user.email}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 text-[10px] tracking-wider uppercase ${
                        user.role === "ADMIN"
                          ? "bg-[var(--p-accent)]/20 text-[var(--p-accent)]"
                          : "bg-white/10 text-[var(--p-muted)]"
                      }`}
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3">{user._count.orders}</td>
                  <td className="py-3 text-xs text-[var(--p-muted)]">
                    {new Date(user.createdAt).toLocaleDateString("id-ID", {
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
