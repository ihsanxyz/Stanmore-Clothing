"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import {
  MANUAL_PAYMENT_ACCOUNTS,
  buildWhatsAppProofUrl,
  getPaymentMethodLabel,
  type ManualPaymentMethod,
} from "@/lib/payment-config";

type OrderReceipt = {
  orderNumber: string;
  mode: string;
  status: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    province: string;
    postalCode: string;
    notes?: string;
  };
  paymentMethod: string;
  items: {
    name: string;
    color: string;
    size: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
};

export function OrderConfirmationClient() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const orderId = params.id;
  const queryStatus = searchParams.get("status");

  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`stanmore_order_${orderId}`);
      if (raw) setReceipt(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [orderId]);

  const isManual =
    receipt?.mode === "manual" ||
    receipt?.paymentMethod === "manual_bank" ||
    receipt?.paymentMethod === "manual_ewallet";

  const manualKey =
    receipt?.paymentMethod === "manual_ewallet"
      ? "manual_ewallet"
      : ("manual_bank" as ManualPaymentMethod);

  const statusLabel =
    queryStatus === "paid"
      ? "Pembayaran Berhasil"
      : queryStatus === "pending" || isManual
        ? "Menunggu Pembayaran"
        : receipt?.mode === "demo"
          ? "Pesanan Tercatat (Mode Simulasi)"
          : "Pesanan Diterima";

  return (
    <div className="wrap pt-32 pb-24 min-h-[75vh] max-w-3xl">
      <div className="pb-8 border-b border-[var(--p-surface)]">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
          {statusLabel}
        </p>
        <h1 className="text-3xl md:text-4xl mb-2">Order #{orderId}</h1>
        <p className="text-sm text-[var(--p-muted)]">
          Terima kasih sudah berbelanja di STANMORE.
        </p>
      </div>

      {receipt ? (
        <div className="pt-8 flex flex-col gap-8">
          {/* Manual Payment Instructions + WhatsApp Proof */}
          {isManual && (
            <div
              className="bg-[var(--p-surface)] border border-[var(--p-accent)]/40 p-6 flex flex-col gap-4"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              <div>
                <p className="text-xs tracking-[0.15em] uppercase text-[var(--p-accent)] mb-1">
                  Instruksi Pembayaran Manual
                </p>
                <p className="text-sm text-[var(--p-muted)]">
                  Transfer tepat sejumlah{" "}
                  <strong className="text-[var(--p-ink)]">
                    {formatPrice(receipt.total)}
                  </strong>{" "}
                  ke rekening berikut, lalu kirim bukti transfer ke WhatsApp kami.
                </p>
              </div>

              <div
                className="bg-[var(--p-bg)] p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                <div>
                  <p className="text-xs text-[var(--p-muted)] uppercase tracking-wider">
                    {MANUAL_PAYMENT_ACCOUNTS[manualKey].provider}
                  </p>
                  <p className="text-lg font-medium tracking-wider text-[var(--p-ink)] mt-0.5 tabular-nums">
                    {MANUAL_PAYMENT_ACCOUNTS[manualKey].accountNumber}
                  </p>
                  <p className="text-xs text-[var(--p-muted)] mt-0.5">
                    a.n. {MANUAL_PAYMENT_ACCOUNTS[manualKey].accountName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      MANUAL_PAYMENT_ACCOUNTS[manualKey].accountNumber
                    );
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="btn btn-secondary text-xs min-h-[38px] px-4 py-2"
                >
                  {copied ? "Tersalin" : "Salin Nomor"}
                </button>
              </div>

              <a
                href={buildWhatsAppProofUrl({
                  orderNumber: receipt.orderNumber,
                  customerName: receipt.customer.fullName,
                  paymentMethod: manualKey,
                  totalFormatted: formatPrice(receipt.total),
                  itemsSummary: receipt.items
                    .map((i) => `${i.name} (${i.size}) x${i.quantity}`)
                    .join(", "),
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full min-h-[48px] text-xs"
              >
                Upload Bukti Pembayaran via WhatsApp &rarr;
              </a>
            </div>
          )}

          {/* Customer & Shipping */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[var(--p-surface)] p-6" style={{ borderRadius: "var(--radius-md)" }}>
            <div>
              <h2 className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] mb-2">
                Penerima
              </h2>
              <p className="text-sm text-[var(--p-ink)] font-medium">{receipt.customer.fullName}</p>
              <p className="text-sm text-[var(--p-muted)]">{receipt.customer.email}</p>
              <p className="text-sm text-[var(--p-muted)]">{receipt.customer.phone}</p>
            </div>
            <div>
              <h2 className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] mb-2">
                Alamat Pengiriman
              </h2>
              <p className="text-sm text-[var(--p-ink)]">{receipt.customer.street}</p>
              <p className="text-sm text-[var(--p-muted)]">
                {receipt.customer.city}, {receipt.customer.province} {receipt.customer.postalCode}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="flex flex-col divide-y divide-[var(--p-surface)]">
            {receipt.items.map((item, idx) => (
              <div key={idx} className="py-4 flex items-center gap-4">
                <div className="w-16 aspect-[3/4] relative overflow-hidden bg-[var(--p-surface)] shrink-0" style={{ borderRadius: "var(--radius-sm)" }}>
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--p-ink)]">{item.name}</p>
                  <p className="text-xs text-[var(--p-muted)] uppercase">
                    {item.color} / {item.size} &times; {item.quantity}
                  </p>
                </div>
                <p className="text-sm tabular-nums text-[var(--p-ink)]">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="bg-[var(--p-surface)] p-6 flex flex-col gap-3 text-sm" style={{ borderRadius: "var(--radius-md)" }}>
            <div className="flex justify-between">
              <span className="text-[var(--p-muted)]">Subtotal</span>
              <span className="tabular-nums">{formatPrice(receipt.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--p-muted)]">Metode Pembayaran</span>
              <span className="text-[var(--p-ink)]">
                {getPaymentMethodLabel(receipt.paymentMethod)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--p-muted)]">Ongkos Kirim</span>
              <span className="tabular-nums">
                {receipt.shipping === 0 ? "Gratis" : formatPrice(receipt.shipping)}
              </span>
            </div>
            <div className="border-t border-white/10 pt-3 flex justify-between text-base font-medium">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(receipt.total)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12">
          <p className="text-sm text-[var(--p-muted)]">
            Detail pesanan #{orderId} dapat dilihat di riwayat akun Anda.
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/shop" className="btn btn-primary">
          Lanjut Belanja
        </Link>
        <Link href="/account" className="btn btn-secondary">
          Lihat Akun
        </Link>
      </div>
    </div>
  );
}
