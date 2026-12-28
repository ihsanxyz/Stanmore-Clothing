import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import {
  getProductBySlugFromDb,
  getRelatedProductsFromDb,
} from "@/lib/catalog";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromDb(slug);
  if (!product) return { title: "Product Not Found | STANMORE" };
  return {
    title: `${product.name} | STANMORE`,
    description: product.description ?? undefined,
  };
}

async function ProductDetailLoader({ slug }: { slug: string }) {
  const product = await getProductBySlugFromDb(slug);
  if (!product) notFound();

  const related = await getRelatedProductsFromDb(product);
  return <ProductDetailClient product={product} related={related} />;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense
      fallback={
        <div className="wrap pt-32 pb-24">
          <p className="text-sm text-[var(--p-muted)]">Memuat produk...</p>
        </div>
      }
    >
      <ProductDetailLoader slug={slug} />
    </Suspense>
  );
}
