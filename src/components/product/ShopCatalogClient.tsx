"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/utils";
import type { ProductWithDetails } from "@/types";

type SortOption = "featured" | "price-asc" | "price-desc";

type CategoryOption = {
  id: number;
  name: string;
  slug: string;
};

export function ShopCatalogClient({
  products = PRODUCTS,
  categories = CATEGORIES.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
}: {
  products?: ProductWithDetails[];
  categories?: CategoryOption[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeCategory = searchParams.get("category") ?? "all";
  const [sort, setSort] = useState<SortOption>("featured");

  const setCategory = (slug: string) => {
    if (slug === "all") {
      router.push("/shop");
    } else {
      router.push(`/shop?category=${slug}`);
    }
  };

  const filteredProducts = useMemo(() => {
    const list =
      activeCategory === "all"
        ? products
        : products.filter((p) => p.category.slug === activeCategory);

    const sorted = [...list];
    if (sort === "price-asc") {
      sorted.sort((a, b) => (a.variants[0]?.price ?? 0) - (b.variants[0]?.price ?? 0));
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [activeCategory, sort, products]);

  return (
    <div className="wrap pt-32 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--p-surface)]">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase mb-3 text-[var(--p-accent)]">
            Catalog
          </p>
          <h1>Semua Koleksi</h1>
        </div>
        <p className="text-sm text-[var(--p-muted)]">
          {filteredProducts.length} produk tersedia
        </p>
      </div>

      {/* Filter & Sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`min-h-[44px] px-5 text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "bg-[var(--p-action)] text-[var(--p-action-ink)]"
                : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`min-h-[44px] px-5 text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                activeCategory === cat.slug
                  ? "bg-[var(--p-action)] text-[var(--p-action-ink)]"
                  : "bg-[var(--p-surface)] text-[var(--p-muted)] hover:text-[var(--p-ink)]"
              }`}
              style={{ borderRadius: "var(--radius-sm)" }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="shop-sort" className="text-xs tracking-[0.12em] uppercase text-[var(--p-muted)]">
            Urutkan
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="min-h-[44px] px-4 text-xs tracking-wider uppercase bg-[var(--p-surface)] text-[var(--p-ink)] border border-white/10 focus:outline-none focus:border-[var(--p-accent)]"
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            <option value="featured">Unggulan</option>
            <option value="price-asc">Harga: Rendah ke Tinggi</option>
            <option value="price-desc">Harga: Tinggi ke Rendah</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-lg mb-6">Belum ada produk di kategori ini.</p>
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="btn btn-primary"
          >
            Lihat Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {filteredProducts.map((product) => {
            const firstImage = product.images[0];
            const minPrice =
              product.variants.length > 0
                ? Math.min(...product.variants.map((v) => v.price))
                : 0;
            const uniqueColors = Array.from(
              new Map(
                product.variants.map((v) => [v.color, v.colorHex ?? "#0a0a0a"])
              ).entries()
            );

            return (
              <Link
                key={product.id}
                href={`/shop/${product.slug}`}
                className="card group flex flex-col"
              >
                <div className="aspect-[3/4] relative overflow-hidden bg-[var(--p-surface)]">
                  {firstImage && (
                    <Image
                      src={firstImage.url}
                      alt={firstImage.alt ?? product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] tracking-[0.15em] uppercase text-[var(--p-muted)] mb-1">
                      {product.category.name}
                    </p>
                    <h2 className="text-base font-medium tracking-normal">{product.name}</h2>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <p className="text-sm text-[var(--p-ink)]">{formatPrice(minPrice)}</p>
                    <div className="flex items-center gap-1.5" aria-label="Pilihan warna">
                      {uniqueColors.map(([color, hex]) => (
                        <span
                          key={color}
                          title={color}
                          className="w-3.5 h-3.5 border border-white/25"
                          style={{ background: hex, borderRadius: "var(--radius-sm)" }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
