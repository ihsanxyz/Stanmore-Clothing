"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { WHATSAPP_ADMIN_NUMBER } from "@/lib/payment-config";

type CustomPackage = {
  id: string;
  category: "Kaos" | "Jersey" | "Hoodie" | "Workshirt" | "Bendera";
  productId: string;
  name: string;
  qtyLabel: string;
  pricePerPcs: number;
  totalPrice: number;
  image: string;
  specs: string[];
};

const CUSTOM_PACKAGES: CustomPackage[] = [
  {
    id: "pkg-kaos-12",
    category: "Kaos",
    productId: "kaos",
    name: "Paket Kaos Komunitas (12 pcs)",
    qtyLabel: "12 pcs",
    pricePerPcs: 85000,
    totalPrice: 1020000,
    image: "/images/custom/7.jpeg",
    specs: ["Cotton Combed 24s", "Sablon Plastisol", "Bebas pilih ukuran S–XL"],
  },
  {
    id: "pkg-kaos-36",
    category: "Kaos",
    productId: "kaos",
    name: "Paket Kaos Event / Panitia (36 pcs)",
    qtyLabel: "36 pcs",
    pricePerPcs: 70000,
    totalPrice: 2520000,
    image: "/images/custom/1.jpeg",
    specs: ["Cotton Combed 30s", "Sablon Plastisol", "Harga grosir 36+ pcs"],
  },
  {
    id: "pkg-jersey-basic",
    category: "Jersey",
    productId: "jersey",
    name: "Paket Jersey Tim Basic (12 pcs)",
    qtyLabel: "12 pcs",
    pricePerPcs: 120000,
    totalPrice: 1440000,
    image: "/images/custom/5.jpeg",
    specs: [
      "Dryfit Milano / Brazil",
      "Atasan Depan Belakang Full Print",
      "Gratis konsultasi desain",
    ],
  },
  {
    id: "pkg-jersey-set",
    category: "Jersey",
    productId: "jersey",
    name: "Paket Jersey Setelan Standar (12 pcs)",
    qtyLabel: "12 pcs",
    pricePerPcs: 165000,
    totalPrice: 1980000,
    image: "/images/custom/9.jpeg",
    specs: [
      "Dryfit Benzema / Airwalk",
      "Atasan Full Print + Celana",
      "Bonus mini flag / official",
    ],
  },
  {
    id: "pkg-hoodie-12",
    category: "Hoodie",
    productId: "hoodie",
    name: "Paket Hoodie Angkatan (12 pcs)",
    qtyLabel: "12 pcs",
    pricePerPcs: 155000,
    totalPrice: 1860000,
    image: "/images/custom/priceHoodie.jpeg",
    specs: ["Cotton Fleece lembut", "Sablon DTF High Detail", "Ukuran S–XL"],
  },
  {
    id: "pkg-workshirt-12",
    category: "Workshirt",
    productId: "workshirt",
    name: "Paket Kemeja PDH / Workshirt (12 pcs)",
    qtyLabel: "12 pcs",
    pricePerPcs: 150000,
    totalPrice: 1800000,
    image: "/images/custom/6.jpeg",
    specs: [
      "Bahan American Drill",
      "Bordir logo & tulisan",
      "Opsi lengan pendek / panjang",
    ],
  },
  {
    id: "pkg-bendera",
    category: "Bendera",
    productId: "bendera",
    name: "Paket Bendera Komunitas (100x150 cm)",
    qtyLabel: "1 pcs",
    pricePerPcs: 125000,
    totalPrice: 125000,
    image: "/images/custom/pricebendera.jpeg",
    specs: ["Bahan TC Printing", "Warna tajam fullprint", "Finishing jahit keliling"],
  },
];

const CATEGORIES = ["Semua", "Kaos", "Jersey", "Hoodie", "Workshirt", "Bendera"] as const;

export default function ShopPackagesPage() {
  const [activeCategory, setActiveCategory] = useState<string>("Semua");

  const filtered =
    activeCategory === "Semua"
      ? CUSTOM_PACKAGES
      : CUSTOM_PACKAGES.filter((p) => p.category === activeCategory);

  return (
    <div className="wrap pt-32 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--p-surface)]">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase mb-3 text-[var(--p-accent)]">
            Custom Packages
          </p>
          <h1>Paket Custom Siap Pesan</h1>
          <p className="text-sm text-[var(--p-muted)] mt-2 max-w-xl">
            Pilih paket populer atau sesuaikan jumlah dan bahan sendiri melalui
            kalkulator harga otomatis.
          </p>
        </div>
        <Link href="/custom" className="btn btn-primary shrink-0">
          Buka Kalkulator Custom &rarr;
        </Link>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 py-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`min-h-[42px] px-5 text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              activeCategory === cat
                ? "bg-[var(--p-action)] text-[var(--p-action-ink)]"
                : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
        {filtered.map((pkg) => {
          const waText = encodeURIComponent(
            `Halo Admin STANMORE, saya tertarik memesan *${pkg.name}* (${formatPrice(pkg.totalPrice)} / ${pkg.qtyLabel}).`
          );

          return (
            <div
              key={pkg.id}
              className="card flex flex-col border border-white/10"
            >
              <div className="aspect-[4/3] relative overflow-hidden bg-[var(--p-surface)]">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <p className="text-[11px] tracking-[0.15em] uppercase text-[var(--p-accent)] mb-1">
                    {pkg.category} &bull; {pkg.qtyLabel}
                  </p>
                  <h2 className="text-lg font-medium mb-2">{pkg.name}</h2>
                  <p className="text-xl font-medium tabular-nums mb-4">
                    {formatPrice(pkg.totalPrice)}{" "}
                    <span className="text-xs text-[var(--p-muted)] font-normal">
                      ({formatPrice(pkg.pricePerPcs)}/pcs)
                    </span>
                  </p>
                  <ul className="flex flex-col gap-1.5 text-xs text-[var(--p-muted)]">
                    {pkg.specs.map((s) => (
                      <li key={s}>&bull; {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <Link
                    href={`/custom?product=${pkg.productId}`}
                    className="btn btn-primary w-full text-xs text-center"
                  >
                    Sesuaikan di Kalkulator &rarr;
                  </Link>
                  <a
                    href={`https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${waText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary w-full text-xs text-center"
                  >
                    Pesan Paket via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
