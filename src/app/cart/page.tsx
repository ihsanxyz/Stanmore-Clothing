"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

const FLAT_SHIPPING = 25000;
const FREE_SHIPPING_THRESHOLD = 750000;

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const shipping =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const total = subtotal + shipping;

  return (
    <div className="wrap pt-32 pb-24 min-h-[75vh]">
      <div className="pb-8 border-b border-[var(--p-surface)] flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
            Shopping Bag
          </p>
          <h1>Cart</h1>
        </div>
        <Link
          href="/shop"
          className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors"
        >
          Lanjut Belanja &rarr;
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-lg text-[var(--p-muted)] mb-8">
            Keranjang belanja kamu masih kosong.
          </p>
          <Link href="/shop" className="btn btn-primary">
            Lihat Koleksi
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 items-start">
          {/* Items list */}
          <div className="lg:col-span-8 flex flex-col divide-y divide-[var(--p-surface)]">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="py-6 flex gap-5 sm:gap-6 items-start"
              >
                <Link
                  href={`/shop/${item.productSlug}`}
                  className="w-24 sm:w-28 aspect-[3/4] relative overflow-hidden bg-[var(--p-surface)] shrink-0"
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <Image
                    src={item.image.url}
                    alt={item.image.alt ?? item.productName}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                </Link>

                <div className="flex-1 flex flex-col sm:flex-row sm:justify-between gap-4">
                  <div>
                    <Link
                      href={`/shop/${item.productSlug}`}
                      className="text-base font-medium hover:text-[var(--p-accent)] transition-colors"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs tracking-wider uppercase text-[var(--p-muted)] mt-1">
                      {item.variant.color} / {item.variant.size}
                    </p>
                    <p className="text-sm text-[var(--p-ink)] mt-2">
                      {formatPrice(item.variant.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Qty Controls */}
                    <div
                      className="flex items-center border border-white/15"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        aria-label="Kurangi jumlah"
                        className="w-11 h-11 flex items-center justify-center text-[var(--p-ink)] hover:bg-[var(--p-surface)] transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        aria-label="Tambah jumlah"
                        className="w-11 h-11 flex items-center justify-center text-[var(--p-ink)] hover:bg-[var(--p-surface)] transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="min-h-[44px] px-2 text-xs tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-accent)] transition-colors cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div
            className="lg:col-span-4 bg-[var(--p-surface)] p-6 sm:p-8 flex flex-col gap-5"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h2 className="text-lg">Ringkasan</h2>

            <div className="flex flex-col gap-3 text-sm border-b border-white/10 pb-5">
              <div className="flex justify-between">
                <span className="text-[var(--p-muted)]">Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--p-muted)]">Estimasi Ongkir</span>
                <span className="tabular-nums">
                  {shipping === 0 ? "Gratis" : formatPrice(shipping)}
                </span>
              </div>
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="text-xs text-[var(--p-muted)]">
                  Tambah {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} lagi untuk gratis ongkir.
                </p>
              )}
            </div>

            <div className="flex justify-between text-base font-medium">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>

            <Link href="/checkout" className="btn btn-primary w-full min-h-[52px]">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
