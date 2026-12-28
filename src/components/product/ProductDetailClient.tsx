"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ProductWithDetails } from "@/types";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";

type Props = {
  product: ProductWithDetails;
  related: ProductWithDetails[];
};

export function ProductDetailClient({ product, related }: Props) {
  const { addItem } = useCart();

  // Unique colors (each colour shown once)
  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          product.variants.map((v) => [
            v.color,
            { color: v.color, hex: v.colorHex ?? "#0a0a0a" },
          ])
        ).values()
      ),
    [product.variants]
  );

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.color ?? "");
  const availableSizes = useMemo(
    () => product.variants.filter((v) => v.color === selectedColor),
    [product.variants, selectedColor]
  );

  const [selectedSize, setSelectedSize] = useState<string>(
    availableSizes[0]?.size ?? product.variants[0]?.size ?? ""
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeVariant =
    product.variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    ) ?? availableSizes[0] ?? product.variants[0];

  // Swatch changes the picture when matching image exists
  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    const matchingVariant = product.variants.find((v) => v.color === color);
    if (matchingVariant) {
      setSelectedSize(matchingVariant.size);
    }
    const imgIdx = product.images.findIndex((img) =>
      (img.alt ?? "").toLowerCase().includes(color.toLowerCase())
    );
    if (imgIdx !== -1) {
      setActiveImageIndex(imgIdx);
    }
  };

  const handleAddToBag = () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    const primaryImage = product.images[activeImageIndex] ?? product.images[0];
    addItem(
      {
        variantId: activeVariant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        image: primaryImage,
        variant: activeVariant,
      },
      1
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  const currentImage = product.images[activeImageIndex] ?? product.images[0];

  return (
    <div className="wrap pt-28 pb-24">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] flex items-center gap-2">
        <Link href="/shop" className="hover:text-[var(--p-ink)] transition-colors">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="hover:text-[var(--p-ink)] transition-colors"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-[var(--p-ink)]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div
            className="photo-frame aspect-[3/4] relative bg-[var(--p-surface)]"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            {currentImage && (
              <Image
                src={currentImage.url}
                alt={currentImage.alt ?? product.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`Lihat gambar ${idx + 1}`}
                  className={`aspect-[3/4] relative overflow-hidden bg-[var(--p-surface)] border transition-colors cursor-pointer ${
                    activeImageIndex === idx
                      ? "border-[var(--p-accent)]"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <Image
                    src={img.url}
                    alt={img.alt ?? `${product.name} ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="150px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Variant Controls */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
              {product.category.name}
            </p>
            <h1 className="text-3xl md:text-4xl mb-4">{product.name}</h1>
            <p className="text-xl font-medium text-[var(--p-ink)]">
              {activeVariant ? formatPrice(activeVariant.price) : ""}
            </p>
          </div>

          {product.description && (
            <p className="text-sm leading-relaxed text-[var(--p-muted)]">
              {product.description}
            </p>
          )}

          {/* Color Swatches */}
          <div>
            <p className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)] mb-3">
              Warna: <span className="text-[var(--p-ink)]">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              {colors.map(({ color, hex }) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleSelectColor(color)}
                    aria-label={`Pilih warna ${color}`}
                    aria-pressed={isSelected}
                    className={`w-11 h-11 flex items-center justify-center border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[var(--p-accent)] scale-105"
                        : "border-white/20 hover:border-white/60"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    <span
                      className="w-7 h-7 block border border-white/15"
                      style={{ background: hex, borderRadius: "var(--radius-sm)" }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs tracking-[0.15em] uppercase text-[var(--p-muted)]">
                Ukuran: <span className="text-[var(--p-ink)]">{selectedSize}</span>
              </p>
              {activeVariant && (
                <p className="text-xs text-[var(--p-muted)]">
                  Stok: {activeVariant.stock} pcs
                </p>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {availableSizes.map((variant) => {
                const isSelected = activeVariant?.id === variant.id;
                const outOfStock = variant.stock <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(variant.size)}
                    className={`min-h-[44px] text-xs font-medium tracking-widest uppercase border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                      isSelected
                        ? "bg-[var(--p-ink)] text-[var(--p-bg)] border-[var(--p-ink)]"
                        : "bg-transparent text-[var(--p-ink)] border-white/15 hover:border-white/50"
                    }`}
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add to Bag CTA */}
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToBag}
              disabled={!activeVariant || activeVariant.stock <= 0}
              className="btn btn-primary w-full min-h-[52px]"
            >
              {addedFeedback ? "Ditambahkan ke Cart" : "Add to Bag"}
            </button>

            {addedFeedback && (
              <Link
                href="/cart"
                className="btn btn-secondary w-full min-h-[48px] text-center"
              >
                Lihat Cart &amp; Checkout &rarr;
              </Link>
            )}
          </div>

          {/* SKU & Shipping */}
          <div className="pt-6 border-t border-[var(--p-surface)] text-xs text-[var(--p-muted)] flex flex-col gap-2">
            <p>SKU: {activeVariant?.sku}</p>
            <p>Pengiriman dari Jakarta Selatan dalam 2 sampai 4 hari kerja.</p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-28 pt-16 border-t border-[var(--p-surface)]">
          <h2 className="text-2xl mb-10">Pilihan lainnya</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/shop/${item.slug}`}
                className="card group"
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  {item.images[0] && (
                    <Image
                      src={item.images[0].url}
                      alt={item.images[0].alt ?? item.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 33vw"
                    />
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-base mb-1">{item.name}</h3>
                  <p className="text-sm text-[var(--p-muted)]">
                    {formatPrice(item.variants[0]?.price ?? 0)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
