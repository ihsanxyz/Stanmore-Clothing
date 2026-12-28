"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

type ProductRow = {
  id: number;
  name: string;
  slug: string;
  published: boolean;
  featured: boolean;
  category: { name: string };
  _count: { variants: number };
  variants: { price: number; stock: number }[];
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((data) => setProducts(data.products ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const togglePublished = async (id: number, published: boolean) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !published }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, published: !published } : p
        )
      );
    }
  };

  const toggleFeatured = async (id: number, featured: boolean) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !featured }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, featured: !featured } : p
        )
      );
    }
  };

  const getMinPrice = (variants: { price: number }[]) =>
    variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 0;

  const getTotalStock = (variants: { stock: number }[]) =>
    variants.reduce((sum, v) => sum + v.stock, 0);

  return (
    <div>
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Catalog
          </p>
          <h1 className="text-2xl">Products</h1>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary text-xs">
          Add Product
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <p className="text-sm text-[var(--p-muted)] py-10 text-center">
          Belum ada produk. Jalankan seed atau tambahkan produk baru.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Produk
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Kategori
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Harga
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Stok
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Varian
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Status
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="py-3">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      /{product.slug}
                    </p>
                  </td>
                  <td className="py-3 text-[var(--p-muted)]">
                    {product.category.name}
                  </td>
                  <td className="py-3">
                    {formatPrice(getMinPrice(product.variants))}
                  </td>
                  <td className="py-3">
                    <span
                      className={
                        getTotalStock(product.variants) < 5
                          ? "text-[var(--p-accent)]"
                          : ""
                      }
                    >
                      {getTotalStock(product.variants)}
                    </span>
                  </td>
                  <td className="py-3 text-[var(--p-muted)]">
                    {product._count.variants}
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          togglePublished(product.id, product.published)
                        }
                        className={`px-2 py-0.5 text-[10px] tracking-wider uppercase cursor-pointer ${
                          product.published
                            ? "bg-green-500/20 text-green-400"
                            : "bg-white/10 text-[var(--p-muted)]"
                        }`}
                        style={{ borderRadius: "var(--radius-sm)" }}
                      >
                        {product.published ? "Published" : "Draft"}
                      </button>
                      <button
                        onClick={() =>
                          toggleFeatured(product.id, product.featured)
                        }
                        className={`px-2 py-0.5 text-[10px] tracking-wider uppercase cursor-pointer ${
                          product.featured
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-white/10 text-[var(--p-muted)]"
                        }`}
                        style={{ borderRadius: "var(--radius-sm)" }}
                      >
                        {product.featured ? "Featured" : "Normal"}
                      </button>
                    </div>
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-xs text-[var(--p-accent)] hover:underline"
                    >
                      Edit
                    </Link>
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
