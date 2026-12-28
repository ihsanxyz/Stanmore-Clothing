"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import {
  calculateCustomQuote,
  type CustomPricingConfig,
} from "@/lib/custom-pricing";

const CUSTOM_PORTFOLIO = [
  { src: "/images/custom/5.jpeg", title: "Venpuz FC Jersey (Front)", tag: "Jersey" },
  { src: "/images/custom/3.jpeg", title: "Venpuz FC Jersey (Back)", tag: "Jersey" },
  { src: "/images/custom/8.jpeg", title: "Secondary School FC", tag: "Jersey" },
  { src: "/images/custom/9.jpeg", title: "Baret Biru Jersey", tag: "Jersey" },
  { src: "/images/custom/6.jpeg", title: "Jaket Satuan Pengamanan", tag: "Jacket" },
  { src: "/images/custom/7.jpeg", title: "Dosmon Racing Team", tag: "Kaos" },
  { src: "/images/custom/1.jpeg", title: "The Girls Gang Tee", tag: "Kaos" },
  { src: "/images/custom/2.jpeg", title: "Arabcollective Longsleeve", tag: "Kaos" },
  { src: "/images/custom/4.jpeg", title: "Custom Longsleeve Tee", tag: "Kaos" },
];

const PRICELIST_IMAGES = [
  { src: "/images/custom/pricelistKaos.jpeg", title: "Kaos Sablon Plastisol" },
  { src: "/images/custom/price4.jpeg", title: "Kaos Sablon DTF Anak" },
  { src: "/images/custom/priceHoodie.jpeg", title: "Hoodie, Zipper & Crewneck" },
  { src: "/images/custom/price3.jpeg", title: "Jersey Paket Basic" },
  { src: "/images/custom/price5.jpeg", title: "Jersey Paket Standar" },
  { src: "/images/custom/price6.jpeg", title: "Jersey Paket Premium" },
  { src: "/images/custom/price1.jpeg", title: "Kemeja / PDH / PDL" },
  { src: "/images/custom/price2.jpeg", title: "Kaos Polo" },
  { src: "/images/custom/pricebendera.jpeg", title: "Bendera Printing" },
  { src: "/images/custom/addons.jpeg", title: "Tambahan / Add-ons" },
];

export function CustomCalculatorClient({
  config,
}: {
  config: CustomPricingConfig;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryProduct = searchParams.get("product");

  const [productId, setProductId] = useState(() => {
    if (queryProduct && config.products.some((p) => p.id === queryProduct)) {
      return queryProduct;
    }
    return config.products[0]?.id ?? "kaos";
  });

  useEffect(() => {
    if (queryProduct && config.products.some((p) => p.id === queryProduct)) {
      setProductId(queryProduct);
      const nextProd = config.products.find((p) => p.id === queryProduct);
      if (nextProd) {
        setMaterialId(nextProd.materials[0]?.id ?? "");
        if (nextProd.sizeType === "flag") {
          setSizeQuantities({ [nextProd.sizes[0]?.label ?? "70x100 cm"]: 1 });
        }
      }
    }
  }, [queryProduct, config.products]);
  const activeProduct = useMemo(
    () =>
      config.products.find((p) => p.id === productId) ?? config.products[0],
    [config.products, productId]
  );

  const [materialId, setMaterialId] = useState(
    activeProduct.materials[0]?.id ?? ""
  );
  const [printMethodId, setPrintMethodId] = useState(
    config.printMethods[0]?.id ?? "standard-included"
  );
  const [positionIds, setPositionIds] = useState<string[]>([]);
  const [sizeQuantities, setSizeQuantities] = useState<Record<string, number>>(
    { M: 6, L: 6 }
  );

  const [customerName, setCustomerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [designLink, setDesignLink] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [trackCode, setTrackCode] = useState("");
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  const handleSelectProduct = (newId: string) => {
    setProductId(newId);
    const nextProd = config.products.find((p) => p.id === newId);
    if (nextProd) {
      setMaterialId(nextProd.materials[0]?.id ?? "");
      if (nextProd.sizeType === "flag") {
        setSizeQuantities({ [nextProd.sizes[0]?.label ?? "100x70 cm"]: 1 });
      } else {
        setSizeQuantities((prev) => {
          const hasApparel = nextProd.sizes.some((s) => (prev[s.label] ?? 0) > 0);
          return hasApparel ? prev : { M: 6, L: 6 };
        });
      }
    }
  };

  const togglePosition = (posId: string) => {
    setPositionIds((prev) =>
      prev.includes(posId) ? prev.filter((id) => id !== posId) : [...prev, posId]
    );
  };

  const updateSizeQty = (label: string, val: number) => {
    setSizeQuantities((prev) => ({
      ...prev,
      [label]: Math.max(0, Math.floor(val || 0)),
    }));
  };

  const quote = useMemo(
    () =>
      calculateCustomQuote({
        config,
        productId,
        materialId,
        printMethodId,
        positionIds,
        sizeQuantities,
      }),
    [config, productId, materialId, printMethodId, positionIds, sizeQuantities]
  );

  const handleCreateOrder = async () => {
    if (submitting) return;
    if (quote.totalQty < 1) {
      setSubmitError("Masukkan minimal 1 pcs pada pilihan ukuran.");
      return;
    }
    if (customerName.trim().length < 2) {
      setSubmitError("Nama lengkap wajib diisi (minimal 2 karakter).");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 9) {
      setSubmitError("Nomor WhatsApp aktif wajib diisi agar admin bisa menghubungi Anda.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          whatsapp,
          productId,
          materialId,
          printMethodId,
          positionIds,
          sizeQuantities,
          designLink,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Gagal membuat pesanan custom.");
        setSubmitting(false);
        return;
      }
      router.push(`/custom/order/${data.orderNumber}`);
    } catch {
      setSubmitError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  const sortedTiers = [...config.discountTiers].sort(
    (a, b) => a.minQty - b.minQty
  );

  return (
    <div className="wrap pt-32 pb-24">
      <div className="pb-8 border-b border-[var(--p-surface)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-3">
            Custom Production
          </p>
          <h1 className="mb-3">Custom Order &amp; Kalkulator Harga</h1>
          <p className="text-sm sm:text-base text-[var(--p-muted)] max-w-2xl">
            Hitung estimasi harga produksi kaos, hoodie, jersey, jacket, polo,
            workshirt, hingga bendera. Buat orderan, lalu tim STANMORE akan
            menghubungi WhatsApp Anda untuk konfirmasi desain &amp; pembayaran.
          </p>
        </div>

        {/* Quick Order Tracker */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = trackCode.trim().toUpperCase();
            if (code) router.push(`/custom/order/${code}`);
          }}
          className="flex gap-2 shrink-0"
        >
          <input
            type="text"
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Lacak No. Order (CST-...)"
            className="admin-input w-48 sm:w-56 text-xs"
          />
          <button type="submit" className="btn btn-secondary text-xs shrink-0">
            Lacak
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start">
        {/* Left: Configurator */}
        <div className="lg:col-span-7 flex flex-col gap-10">
          {/* 1. Product Type */}
          <div>
            <h2 className="text-lg mb-4">1. Pilih Jenis Produk</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {config.products.map((prod) => {
                const active = prod.id === productId;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => handleSelectProduct(prod.id)}
                    aria-pressed={active}
                    className={`p-4 text-left border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--p-accent)] bg-[var(--p-surface)]"
                        : "border-white/15 hover:border-white/40"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    <span className="block text-sm font-medium mb-1">
                      {prod.name}
                    </span>
                    <span className="block text-xs text-[var(--p-muted)] tabular-nums">
                      Mulai {formatPrice(prod.basePrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Material */}
          <div>
            <h2 className="text-lg mb-4">2. Pilih Bahan / Paket</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activeProduct.materials.map((mat) => {
                const active = mat.id === materialId;
                const priceLabel = mat.qtyTiers
                  ? `${formatPrice(mat.qtyTiers[mat.qtyTiers.length - 1].unitPrice)}–${formatPrice(mat.qtyTiers[0].unitPrice)}/pcs`
                  : mat.extraPrice === 0
                    ? "Harga dasar paket"
                    : `+ ${formatPrice(mat.extraPrice)}/pcs`;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setMaterialId(mat.id)}
                    aria-pressed={active}
                    className={`p-4 text-left border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--p-accent)] bg-[var(--p-surface)]"
                        : "border-white/15 hover:border-white/40"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    <span className="block text-sm font-medium mb-1">
                      {mat.name}
                    </span>
                    <span className="block text-xs text-[var(--p-muted)] tabular-nums">
                      {priceLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Print Method & Positions */}
          <div>
            <h2 className="text-lg mb-4">3. Teknik Cetak</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {config.printMethods.map((pm) => {
                const active = pm.id === printMethodId;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPrintMethodId(pm.id)}
                    aria-pressed={active}
                    className={`p-4 text-left border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--p-accent)] bg-[var(--p-surface)]"
                        : "border-white/15 hover:border-white/40"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    <span className="block text-sm font-medium mb-1">
                      {pm.name}
                    </span>
                    <span className="block text-xs text-[var(--p-muted)] tabular-nums">
                      {pm.extraPrice === 0
                        ? "Rp 0"
                        : `+ ${formatPrice(pm.extraPrice)}/pcs`}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeProduct.sizeType === "apparel" &&
              printMethodId !== "polos" && (
                <div className="mt-5">
                  <p className="text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-3">
                    Titik Cetak (bisa pilih lebih dari satu)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {config.printPositions.map((pos) => {
                      const checked = positionIds.includes(pos.id);
                      return (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => togglePosition(pos.id)}
                          aria-pressed={checked}
                          className={`p-3.5 text-left border transition-colors cursor-pointer ${
                            checked
                              ? "border-[var(--p-accent)] bg-[var(--p-surface)]"
                              : "border-white/15 hover:border-white/40"
                          }`}
                          style={{ borderRadius: "var(--radius-sm)" }}
                        >
                          <span className="block text-xs font-medium mb-1">
                            {pos.name}
                          </span>
                          <span className="block text-[11px] text-[var(--p-muted)] tabular-nums">
                            + {formatPrice(pos.extraPrice)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
          </div>

          {/* 4. Sizes & Quantities */}
          <div>
            <h2 className="text-lg mb-2">
              4. Jumlah per {activeProduct.sizeType === "flag" ? "Dimensi" : "Ukuran"}
            </h2>
            <p className="text-xs text-[var(--p-muted)] mb-4">
              Masukkan jumlah pcs yang diinginkan pada masing-masing ukuran.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {activeProduct.sizes.map((size) => {
                const flagPrice = quote.material?.sizePrices?.[size.label];
                return (
                <div
                  key={size.label}
                  className="bg-[var(--p-surface)] p-3.5 border border-white/10 flex items-center justify-between gap-3"
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <div>
                    <span className="block text-sm font-medium">
                      {size.label}
                    </span>
                    <span className="block text-[11px] text-[var(--p-muted)]">
                      {typeof flagPrice === "number"
                        ? formatPrice(flagPrice)
                        : size.extraPrice > 0
                          ? `+${formatPrice(size.extraPrice)}`
                          : "Normal"}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={sizeQuantities[size.label] ?? 0}
                    onChange={(e) =>
                      updateSizeQty(size.label, Number(e.target.value))
                    }
                    aria-label={`Jumlah ukuran ${size.label}`}
                    className="w-20 min-h-[40px] px-2.5 text-center bg-[var(--p-bg)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)] tabular-nums"
                    style={{ borderRadius: "var(--radius-sm)" }}
                  />
                </div>
                );
              })}
            </div>
          </div>

          {/* 5. Data Pemesan & Referensi Desain */}
          <div>
            <h2 className="text-lg mb-4">5. Data Pemesan &amp; Referensi Desain</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="custom-name"
                  className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2"
                >
                  Nama Lengkap / Tim / Brand *
                </label>
                <input
                  id="custom-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Rizky / Tim Futsal Jakarta"
                  className="admin-input"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-whatsapp"
                  className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2"
                >
                  No. WhatsApp Aktif *
                </label>
                <input
                  id="custom-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  className="admin-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="custom-design"
                  className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2"
                >
                  Link Desain / Google Drive / Canva (Opsional)
                </label>
                <input
                  id="custom-design"
                  type="url"
                  value={designLink}
                  onChange={(e) => setDesignLink(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="admin-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="custom-notes"
                  className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2"
                >
                  Catatan Tambahan (Warna kain, nama/nomor punggung, dll)
                </label>
                <textarea
                  id="custom-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Warna hitam, cetak logo di dada kiri..."
                  className="admin-input resize-y"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Live Price Summary */}
        <div
          className="lg:col-span-5 bg-[var(--p-surface)] p-6 sm:p-8 flex flex-col gap-5 lg:sticky lg:top-28"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[var(--p-accent)] mb-1">
              Estimasi Otomatis
            </p>
            <h2 className="text-xl">Ringkasan Custom Order</h2>
          </div>

          <div className="flex flex-col gap-2.5 text-sm border-t border-white/10 pt-4">
            <Row label="Produk" value={quote.product.name} />
            <Row label="Bahan" value={quote.material?.name ?? "-"} />
            <Row label="Teknik Cetak" value={quote.printMethod.name} />
            {quote.product.sizeType === "apparel" &&
              quote.selectedPositions.length > 0 && (
                <Row
                  label="Titik Cetak"
                  value={quote.selectedPositions.map((p) => p.name).join(", ")}
                />
              )}
            <Row label="Total Jumlah" value={`${quote.totalQty} pcs`} />
            <Row
              label="Estimasi Pengerjaan"
              value={quote.product.leadTimeDays}
            />
          </div>

          <div className="flex flex-col gap-2.5 text-sm border-t border-white/10 pt-4">
            <Row
              label="Harga Satuan Dasar"
              value={formatPrice(quote.baseUnitPrice)}
            />
            <Row
              label="Subtotal"
              value={formatPrice(quote.subtotalBeforeDiscount)}
            />
            {quote.discountPercent > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Diskon Grosir ({quote.discountPercent}%)</span>
                <span className="tabular-nums">
                  - {formatPrice(quote.discountAmount)}
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-white/10 pt-4 flex items-baseline justify-between">
            <div>
              <span className="block text-sm text-[var(--p-muted)]">
                Estimasi Total
              </span>
              {quote.totalQty > 0 && (
                <span className="text-xs text-[var(--p-muted)]">
                  Rata-rata {formatPrice(quote.avgUnitPrice)} / pcs
                </span>
              )}
            </div>
            <span className="text-2xl font-medium tabular-nums">
              {formatPrice(quote.finalTotal)}
            </span>
          </div>

          {/* Discount tiers info */}
          {sortedTiers.length > 0 && (
            <div
              className="bg-[var(--p-bg)] p-4 border border-white/10"
              style={{ borderRadius: "var(--radius-sm)" }}
            >
              <p className="text-[11px] tracking-[0.15em] uppercase text-[var(--p-muted)] mb-2">
                Diskon Otomatis Pesanan Banyak
              </p>
              <div className="flex flex-wrap gap-2">
                {sortedTiers.map((t) => {
                  const active = quote.discountPercent === t.discountPercent;
                  return (
                    <span
                      key={t.minQty}
                      className={`text-xs px-2.5 py-1 border ${
                        active
                          ? "border-[var(--p-accent)] text-[var(--p-accent)]"
                          : "border-white/10 text-[var(--p-muted)]"
                      }`}
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      &ge; {t.minQty} pcs: -{t.discountPercent}%
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {submitError && (
            <p className="text-xs text-[var(--p-accent)]" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="button"
            disabled={submitting || quote.totalQty === 0}
            onClick={handleCreateOrder}
            className="btn btn-primary w-full min-h-[52px] text-center disabled:opacity-50"
          >
            {submitting ? "Membuat Orderan..." : "Buat Orderan \u2192"}
          </button>

          <p className="text-[11px] text-[var(--p-muted)] text-center">
            Setelah orderan dibuat, Anda dapat memantau progres produksi dan
            admin STANMORE akan menghubungi WhatsApp Anda untuk konfirmasi desain &amp; pembayaran.
          </p>
        </div>
      </div>

      {/* Size Chart */}
      <div id="size-chart" className="pt-20 mt-16 border-t border-[var(--p-surface)]">
        <div className="mb-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Size Guide
          </p>
          <h2 className="text-2xl mb-2">Panduan Ukuran (Size Chart)</h2>
          <p className="text-sm text-[var(--p-muted)]">
            Toleransi ukuran jahitan &plusmn; 1–2 cm (dalam satuan cm).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="bg-[var(--p-surface)] p-6 overflow-x-auto"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h3 className="text-sm uppercase tracking-wider mb-4">
              Kaos &amp; Jersey (Lebar &times; Panjang)
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-[var(--p-muted)] uppercase">
                  <th className="pb-2 font-normal">Size</th>
                  <th className="pb-2 font-normal">Lebar Dada</th>
                  <th className="pb-2 font-normal">Panjang Baju</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 tabular-nums">
                <tr><td className="py-2 font-medium">S</td><td>48 cm</td><td>68 cm</td></tr>
                <tr><td className="py-2 font-medium">M</td><td>50 cm</td><td>70 cm</td></tr>
                <tr><td className="py-2 font-medium">L</td><td>52 cm</td><td>72 cm</td></tr>
                <tr><td className="py-2 font-medium">XL</td><td>54 cm</td><td>74 cm</td></tr>
                <tr><td className="py-2 font-medium">XXL</td><td>57 cm</td><td>77 cm</td></tr>
                <tr><td className="py-2 font-medium">XXXL</td><td>60 cm</td><td>80 cm</td></tr>
              </tbody>
            </table>
          </div>

          <div
            className="bg-[var(--p-surface)] p-6 overflow-x-auto"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <h3 className="text-sm uppercase tracking-wider mb-4">
              Hoodie, Jacket &amp; Workshirt (Lebar &times; Panjang)
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-[var(--p-muted)] uppercase">
                  <th className="pb-2 font-normal">Size</th>
                  <th className="pb-2 font-normal">Lebar Dada</th>
                  <th className="pb-2 font-normal">Panjang Badan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 tabular-nums">
                <tr><td className="py-2 font-medium">S</td><td>52 cm</td><td>66 cm</td></tr>
                <tr><td className="py-2 font-medium">M</td><td>55 cm</td><td>69 cm</td></tr>
                <tr><td className="py-2 font-medium">L</td><td>58 cm</td><td>72 cm</td></tr>
                <tr><td className="py-2 font-medium">XL</td><td>61 cm</td><td>75 cm</td></tr>
                <tr><td className="py-2 font-medium">XXL</td><td>64 cm</td><td>78 cm</td></tr>
                <tr><td className="py-2 font-medium">XXXL</td><td>67 cm</td><td>80 cm</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pricelist Resmi STANMORE */}
      <div id="pricelist" className="pt-20 mt-16 border-t border-[var(--p-surface)]">
        <div className="mb-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Official Pricelist
          </p>
          <h2 className="text-2xl mb-2">Pricelist Resmi Produksi Custom</h2>
          <p className="text-sm text-[var(--p-muted)]">
            Klik gambar pricelist untuk memperbesar detail paket dan bahan.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {PRICELIST_IMAGES.map((item) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setLightbox(item)}
              className="card group text-left cursor-pointer border border-white/10 hover:border-[var(--p-accent)] transition-colors"
            >
              <div className="aspect-[3/4] relative overflow-hidden bg-[var(--p-surface)]">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-[var(--p-ink)] truncate">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Hasil Produksi Custom Klien */}
      <div className="pt-20 mt-16 border-t border-[var(--p-surface)]">
        <div className="mb-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Client Portfolio
          </p>
          <h2 className="text-2xl mb-2">Hasil Produksi Custom Klien</h2>
          <p className="text-sm text-[var(--p-muted)]">
            Contoh kaos, jersey, dan jaket hasil pesanan custom klien STANMORE (bukan produk ready-stock).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
          {CUSTOM_PORTFOLIO.map((item) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setLightbox(item)}
              className="card group text-left cursor-pointer"
            >
              <div className="aspect-[4/5] relative overflow-hidden bg-[var(--p-surface)]">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 33vw"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[var(--p-ink)] truncate">
                  {item.title}
                </p>
                <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 bg-white/10 text-[var(--p-muted)] shrink-0">
                  {item.tag}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[var(--p-surface)] p-3 border border-white/15"
            style={{ borderRadius: "var(--radius-md)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 pb-2">
              <p className="text-sm font-medium text-[var(--p-ink)]">
                {lightbox.title}
              </p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="text-xs uppercase tracking-wider text-[var(--p-muted)] hover:text-[var(--p-ink)] px-2 py-1 cursor-pointer"
              >
                Tutup &times;
              </button>
            </div>
            <div className="relative w-full max-h-[80vh] aspect-[3/4] mx-auto overflow-hidden bg-black">
              <Image
                src={lightbox.src}
                alt={lightbox.title}
                fill
                className="object-contain"
                sizes="90vw"
              />
            </div>
          </div>
        </div>
      )}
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
