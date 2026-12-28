import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const metadata: Metadata = {
  title: "Account | STANMORE",
  description: "Profil dan riwayat pesanan STANMORE.",
};

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap pt-32 pb-24 min-h-[75vh] flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  const session = await auth();
  const user = session?.user as
    | { id?: string; name?: string | null; email?: string | null; role?: string }
    | undefined;

  if (!user) {
    return (
      <div className="wrap pt-32 pb-24 min-h-[75vh]">
        <div className="pb-8 border-b border-[var(--p-surface)] flex items-end justify-between">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
              Member
            </p>
            <h1>Account</h1>
          </div>
          <Link href="/login" className="btn btn-primary">
            Masuk / Daftar
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10">
          <div
            className="bg-[var(--p-surface)] p-6 sm:p-8"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h2 className="text-lg mb-3">Riwayat Pesanan</h2>
            <p className="text-sm text-[var(--p-muted)] mb-6">
              Masuk ke akun Anda untuk melihat riwayat pesanan, resi pengiriman,
              dan status pembayaran.
            </p>
            <Link href="/shop" className="btn btn-secondary">
              Lihat Koleksi
            </Link>
          </div>

          <div
            className="bg-[var(--p-surface)] p-6 sm:p-8"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h2 className="text-lg mb-3">Alamat Tersimpan</h2>
            <p className="text-sm text-[var(--p-muted)]">
              Alamat pengiriman yang Anda gunakan saat checkout akan tersimpan
              di sini setelah Anda masuk ke akun Anda.
            </p>
          </div>
        </div>
      </div>
    );
  }

  let orders: {
    id: number;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: Date;
    payment: { method: string | null; status: string } | null;
    items: {
      id: number;
      quantity: number;
      price: number;
      variant: {
        size: string;
        color: string;
        product: { name: string };
      };
    }[];
  }[] = [];

  let addresses: {
    id: number;
    label: string;
    fullName: string;
    phone: string;
    street: string;
    city: string;
    province: string;
    postalCode: string;
  }[] = [];

  if (process.env.DATABASE_URL && user.id) {
    try {
      [orders, addresses] = await Promise.all([
        prisma.order.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            total: true,
            status: true,
            createdAt: true,
            payment: { select: { method: true, status: true } },
            items: {
              select: {
                id: true,
                quantity: true,
                price: true,
                variant: {
                  select: {
                    size: true,
                    color: true,
                    product: { select: { name: true } },
                  },
                },
              },
            },
          },
        }),
        prisma.address.findMany({
          where: { userId: user.id },
          orderBy: { id: "desc" },
          take: 4,
        }),
      ]);
    } catch {
      // Fallback gracefully if DB is unreachable
    }
  }

  return (
    <div className="wrap pt-32 pb-24 min-h-[75vh]">
      <div className="pb-8 border-b border-[var(--p-surface)] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            {user.role === "ADMIN" ? "Admin Account" : "Member"}
          </p>
          <h1>{user.name ?? "Account"}</h1>
          <p className="text-sm text-[var(--p-muted)] mt-1">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn btn-primary text-xs">
              Admin Dashboard
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-10">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="text-lg mb-2">Riwayat Pesanan</h2>
          {orders.length === 0 ? (
            <div
              className="bg-[var(--p-surface)] p-6 sm:p-8"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              <p className="text-sm text-[var(--p-muted)] mb-5">
                Belum ada pesanan tercatat di akun ini.
              </p>
              <Link href="/shop" className="btn btn-primary text-xs">
                Mulai Belanja
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-[var(--p-surface)] p-6"
                style={{ borderRadius: "var(--radius-md)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {formatPrice(order.total)}
                    </p>
                    <span className="text-[10px] tracking-wider uppercase text-[var(--p-accent)]">
                      {order.status}
                    </span>
                  </div>
                </div>
                <div className="pt-4 flex flex-col gap-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-xs text-[var(--p-muted)]"
                    >
                      <span>
                        {item.variant.product.name} ({item.variant.color} /{" "}
                        {item.variant.size}) &times; {item.quantity}
                      </span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div>
          <h2 className="text-lg mb-4">Alamat Tersimpan</h2>
          {addresses.length === 0 ? (
            <div
              className="bg-[var(--p-surface)] p-6"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              <p className="text-sm text-[var(--p-muted)]">
                Belum ada alamat tersimpan. Alamat akan otomatis disimpan saat
                Anda melakukan checkout.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-[var(--p-surface)] p-5"
                  style={{ borderRadius: "var(--radius-md)" }}
                >
                  <p className="text-xs tracking-wider uppercase text-[var(--p-accent)] mb-1">
                    {addr.label}
                  </p>
                  <p className="text-sm font-medium">{addr.fullName}</p>
                  <p className="text-xs text-[var(--p-muted)] mt-1">
                    {addr.street}, {addr.city}, {addr.province}{" "}
                    {addr.postalCode}
                  </p>
                  <p className="text-xs text-[var(--p-muted)] mt-1">
                    {addr.phone}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
