"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import {
  MANUAL_PAYMENT_ACCOUNTS,
  MIDTRANS_MAINTENANCE,
  buildWhatsAppProofUrl,
  type ManualPaymentMethod,
  type PaymentMethod,
} from "@/lib/payment-config";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

const FREE_SHIPPING_THRESHOLD = 750000;

type FieldErrors = Partial<Record<string, string[]>>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    MIDTRANS_MAINTENANCE ? "manual_bank" : "qris"
  );
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const shippingCost =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25000;

  const total = subtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || loading) return;

    setLoading(true);
    setErrorMessage("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName,
            email,
            phone,
            street,
            city,
            province,
            postalCode,
            notes: notes || undefined,
          },
          paymentMethod,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error ?? "Gagal memproses checkout");
        if (data.details) setFieldErrors(data.details);
        setLoading(false);
        return;
      }

      const receipt = {
        orderNumber: data.orderNumber,
        mode: data.mode,
        status:
          data.mode === "midtrans" || data.mode === "manual"
            ? "PENDING"
            : "DEMO_CONFIRMED",
        customer: { fullName, email, phone, street, city, province, postalCode, notes },
        paymentMethod,
        items: items.map((i) => ({
          name: i.productName,
          color: i.variant.color,
          size: i.variant.size,
          price: i.variant.price,
          quantity: i.quantity,
          image: i.image.url,
        })),
        subtotal: data.subtotal,
        shipping: data.shipping,
        total: data.total,
        createdAt: new Date().toISOString(),
      };

      try {
        sessionStorage.setItem(`stanmore_order_${data.orderNumber}`, JSON.stringify(receipt));
      } catch {
        // ignore sessionStorage error
      }

      if (data.mode === "midtrans" && data.snapToken && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => {
            clearCart();
            router.push(`/order/${data.orderNumber}?status=paid`);
          },
          onPending: () => {
            clearCart();
            router.push(`/order/${data.orderNumber}?status=pending`);
          },
          onError: () => {
            setErrorMessage("Pembayaran gagal diproses. Silakan coba lagi.");
            setLoading(false);
          },
          onClose: () => {
            setLoading(false);
          },
        });
        return;
      }

      if (data.mode === "midtrans" && data.snapUrl) {
        clearCart();
        window.location.href = data.snapUrl;
        return;
      }

      clearCart();
      router.push(`/order/${data.orderNumber}`);
    } catch {
      setErrorMessage("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="wrap pt-32 pb-24 min-h-[75vh] text-center">
        <h1 className="mb-4">Checkout</h1>
        <p className="text-base text-[var(--p-muted)] mb-8">
          Keranjang belanja kamu kosong. Tambahkan produk terlebih dahulu.
        </p>
        <Link href="/shop" className="btn btn-primary">
          Lihat Koleksi
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap pt-32 pb-24">
      <div className="pb-8 border-b border-[var(--p-surface)] flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
            Step 2 of 2
          </p>
          <h1>Checkout</h1>
        </div>
        <Link
          href="/cart"
          className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors"
        >
          &larr; Kembali ke Cart
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 items-start" noValidate>
        {/* Left: Shipping Form */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div>
            <h2 className="text-xl mb-6">Alamat Pengiriman</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Nama Lengkap *
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rizky Pratama"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.fullName && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.fullName[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rizky@stanmore.example"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.email && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.email[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  No. WhatsApp / Telepon *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08123456789"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.phone[0]}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="street" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Alamat Lengkap *
                </label>
                <textarea
                  id="street"
                  required
                  rows={3}
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                  className="w-full p-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.street && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.street[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="city" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Kota / Kabupaten *
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jakarta Selatan"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.city && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.city[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="province" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Provinsi *
                </label>
                <input
                  id="province"
                  type="text"
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="DKI Jakarta"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.province && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.province[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Kode Pos *
                </label>
                <input
                  id="postalCode"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="12190"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
                {fieldErrors.postalCode && (
                  <p className="text-xs text-[var(--p-accent)] mt-1.5">{fieldErrors.postalCode[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="notes" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                  Catatan (Opsional)
                </label>
                <input
                  id="notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Titip di pos satpam"
                  className="w-full min-h-[46px] px-4 bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                  style={{ borderRadius: "var(--radius-sm)" }}
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h2 className="text-xl mb-4">Metode Pembayaran</h2>

            {/* Manual Payment Methods */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(["manual_bank", "manual_ewallet"] as ManualPaymentMethod[]).map(
                (key) => {
                  const info = MANUAL_PAYMENT_ACCOUNTS[key];
                  const active = paymentMethod === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(key);
                        setCopiedAccount(false);
                      }}
                      aria-pressed={active}
                      className={`p-5 text-left border transition-colors cursor-pointer ${
                        active
                          ? "border-[var(--p-accent)] bg-[var(--p-surface)]"
                          : "border-white/15 hover:border-white/40"
                      }`}
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      <span className="block text-sm font-medium uppercase tracking-wider mb-1">
                        {info.label}
                      </span>
                      <p className="text-xs text-[var(--p-muted)]">
                        {info.shortDesc}
                      </p>
                    </button>
                  );
                }
              )}
            </div>

            {/* Selected Manual Account Info + WhatsApp Proof Upload */}
            {(paymentMethod === "manual_bank" ||
              paymentMethod === "manual_ewallet") && (
              <div
                className="mt-4 p-5 bg-[var(--p-surface)] border border-white/15 flex flex-col gap-4"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                <div>
                  <p className="text-[11px] tracking-[0.15em] uppercase text-[var(--p-accent)] mb-1">
                    Detail Pembayaran {MANUAL_PAYMENT_ACCOUNTS[paymentMethod].label}
                  </p>
                  <p className="text-xs text-[var(--p-muted)]">
                    Silakan transfer sesuai total pesanan ke rekening berikut, lalu kirim bukti transfer via WhatsApp dan klik &ldquo;Buat Pesanan&rdquo;.
                  </p>
                </div>

                <div className="bg-[var(--p-bg)] p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3" style={{ borderRadius: "var(--radius-sm)" }}>
                  <div>
                    <p className="text-xs text-[var(--p-muted)] uppercase tracking-wider">
                      {MANUAL_PAYMENT_ACCOUNTS[paymentMethod].provider}
                    </p>
                    <p className="text-lg font-medium tracking-wider text-[var(--p-ink)] mt-0.5 tabular-nums">
                      {MANUAL_PAYMENT_ACCOUNTS[paymentMethod].accountNumber}
                    </p>
                    <p className="text-xs text-[var(--p-muted)] mt-0.5">
                      a.n. {MANUAL_PAYMENT_ACCOUNTS[paymentMethod].accountName} &bull; Total: {formatPrice(total)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        MANUAL_PAYMENT_ACCOUNTS[paymentMethod].accountNumber
                      );
                      setCopiedAccount(true);
                      setTimeout(() => setCopiedAccount(false), 2000);
                    }}
                    className="btn btn-secondary text-xs min-h-[38px] px-4 py-2"
                  >
                    {copiedAccount ? "Tersalin" : "Salin Nomor"}
                  </button>
                </div>

                <a
                  href={buildWhatsAppProofUrl({
                    customerName: fullName || undefined,
                    paymentMethod,
                    totalFormatted: formatPrice(total),
                    itemsSummary: items
                      .map((i) => `${i.productName} (${i.variant.size}) x${i.quantity}`)
                      .join(", "),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary w-full min-h-[46px] text-xs border-[#25D366]/50 text-[#25D366] hover:border-[#25D366]"
                >
                  Upload Bukti Pembayaran via WhatsApp &rarr;
                </a>
              </div>
            )}

            {/* Midtrans Methods (Maintenance) */}
            <div className="mt-5">
              <p className="text-[11px] tracking-[0.15em] uppercase text-[var(--p-muted)] mb-2.5">
                Pembayaran Otomatis (Midtrans)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "qris", title: "QRIS", desc: "Scan QR instan" },
                  { id: "va", title: "Virtual Account", desc: "BCA, BNI, Mandiri, BRI" },
                  { id: "ewallet", title: "E-Wallet Otomatis", desc: "GoPay, OVO, ShopeePay" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={MIDTRANS_MAINTENANCE}
                    onClick={() => {
                      if (!MIDTRANS_MAINTENANCE) {
                        setPaymentMethod(m.id as PaymentMethod);
                      }
                    }}
                    className={`p-4 text-left border transition-colors ${
                      MIDTRANS_MAINTENANCE
                        ? "border-white/10 bg-[var(--p-surface)]/40 opacity-50 cursor-not-allowed"
                        : paymentMethod === m.id
                          ? "border-[var(--p-accent)] bg-[var(--p-surface)] cursor-pointer"
                          : "border-white/15 hover:border-white/40 cursor-pointer"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium uppercase tracking-wider">
                        {m.title}
                      </span>
                      {MIDTRANS_MAINTENANCE && (
                        <span className="text-[9px] tracking-wider uppercase px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400">
                          Maintenance
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--p-muted)]">
                      {MIDTRANS_MAINTENANCE ? "Sedang dalam pemeliharaan" : m.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div
          className="lg:col-span-5 bg-[var(--p-surface)] p-6 sm:p-8 flex flex-col gap-6 lg:sticky lg:top-28"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="text-lg">Ringkasan Pesanan</h2>

          <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.variantId} className="flex gap-4 items-center">
                <div
                  className="w-14 aspect-[3/4] relative overflow-hidden bg-[var(--p-bg)] shrink-0"
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <Image
                    src={item.image.url}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes="60px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-[var(--p-ink)]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-[var(--p-muted)] uppercase">
                    {item.variant.color} / {item.variant.size} &times; {item.quantity}
                  </p>
                </div>
                <p className="text-sm tabular-nums text-[var(--p-ink)]">
                  {formatPrice(item.variant.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-5 flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--p-muted)]">Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--p-muted)]">Ongkos Kirim</span>
              <span className="tabular-nums">
                {shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}
              </span>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 flex justify-between text-base font-medium">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(total)}</span>
          </div>

          {errorMessage && (
            <p className="text-xs text-[var(--p-accent)]" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full min-h-[52px] disabled:opacity-50"
          >
            {loading
              ? "Memproses..."
              : paymentMethod === "manual_bank" ||
                  paymentMethod === "manual_ewallet"
                ? "Buat Pesanan"
                : "Bayar Sekarang"}
          </button>

          <p className="text-[11px] text-[var(--p-muted)] text-center">
            {paymentMethod === "manual_bank" ||
            paymentMethod === "manual_ewallet"
              ? "Transfer ke rekening yang tertera dan kirim bukti pembayaran melalui WhatsApp."
              : "Mendukung QRIS, GoPay, OVO, Virtual Account BCA/BNI/Mandiri/BRI via Midtrans."}
          </p>
        </div>
      </form>
    </div>
  );
}
