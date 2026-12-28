import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCustomPricingConfig } from "@/lib/custom-pricing-server";
import { formatPrice } from "@/lib/utils";

async function CustomServicesGrid() {
  const config = await getCustomPricingConfig();

  const servicePhotos: Record<string, string> = {
    kaos: "/images/custom/7.jpeg",
    hoodie: "/images/custom/priceHoodie.jpeg",
    jersey: "/images/custom/5.jpeg",
    jacket: "/images/custom/6.jpeg",
    polo: "/images/custom/price2.jpeg",
    workshirt: "/images/custom/price1.jpeg",
    bendera: "/images/custom/pricebendera.jpeg",
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {config.products.map((prod) => (
        <Link
          key={prod.id}
          href={`/custom?product=${prod.id}`}
          className="card group flex flex-col"
        >
          <div className="aspect-[4/5] relative overflow-hidden bg-[var(--p-surface)]">
            <Image
              src={servicePhotos[prod.id] ?? "/images/custom/1.jpeg"}
              alt={`Layanan Custom ${prod.name}`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between gap-2">
            <div>
              <h3 className="text-base font-medium mb-1">{prod.name}</h3>
              <p className="text-xs" style={{ color: "var(--p-muted)" }}>
                {prod.leadTimeDays}
              </p>
            </div>
            <p className="text-sm text-[var(--p-accent)] pt-1 tabular-nums">
              Mulai {formatPrice(prod.basePrice)}/pcs &rarr;
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ─── HERO ──────────────────────────────────────────────────────── */}
      <section className="hero relative flex items-end justify-center overflow-hidden">
        <h1 className="sr-only">STANMORE — Custom Apparel &amp; Printing</h1>

        {/* Background photo */}
        <div className="absolute inset-0">
          <Image
            src="/images/background1.png"
            alt="STANMORE custom apparel production"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(10,10,10,0.65) 0%, rgba(10,10,10,0.1) 35%, transparent 100%)",
            }}
          />
        </div>

        {/* Centered bottom CTA */}
        <div className="wrap relative z-10 pb-12 md:pb-16 flex justify-center">
          <Link
            href="/custom"
            className="group relative overflow-hidden inline-flex items-center justify-center gap-3 px-10 py-4 text-sm font-medium tracking-[0.2em] uppercase bg-[#0a0a0a]/85 !text-white border border-white/35 backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#e11d48] hover:shadow-[0_10px_28px_rgba(225,29,72,0.35)] active:translate-y-0"
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[#e11d48] -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"
            />
            <span className="relative z-10">Hitung Harga Custom</span>
            <span
              aria-hidden="true"
              className="relative z-10 inline-block transition-transform duration-300 ease-out group-hover:translate-x-1.5"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </section>

      {/* ─── LAYANAN PRODUKSI CUSTOM ───────────────────────────────────── */}
      <section className="!min-h-0 py-24 md:py-32">
        <div className="wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p
                className="text-xs tracking-[0.2em] uppercase mb-3"
                style={{ color: "var(--p-accent)" }}
              >
                Layanan Produksi
              </p>
              <h2>Buat apparel &amp; merch sesuai desain kamu</h2>
            </div>
            <Link
              href="/shop"
              className="text-sm tracking-wide uppercase hover:text-[var(--p-accent)] transition-colors"
              style={{ color: "var(--p-muted)" }}
            >
              Lihat Paket Custom &rarr;
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="aspect-[4/5] bg-[var(--p-surface)] animate-pulse"
                    style={{ borderRadius: "var(--radius-md)" }}
                  />
                ))}
              </div>
            }
          >
            <CustomServicesGrid />
          </Suspense>
        </div>
      </section>

      {/* ─── CUSTOM PRODUCTION SHOWCASE ────────────────────────────────── */}
      <section className="!min-h-0 py-24 md:py-32 border-t border-[var(--p-surface)]">
        <div className="wrap">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p
                className="text-xs tracking-[0.2em] uppercase mb-3"
                style={{ color: "var(--p-accent)" }}
              >
                Client Portfolio
              </p>
              <h2>Hasil Produksi Custom Klien</h2>
              <p
                className="text-sm mt-2 max-w-xl"
                style={{ color: "var(--p-muted)" }}
              >
                Portofolio kaos, jersey, dan jaket buatan tim produksi kami untuk
                komunitas, tim olahraga, dan brand (bukan stok katalog siap kirim).
              </p>
            </div>
            <Link href="/custom" className="btn btn-primary shrink-0">
              Buka Kalkulator Harga &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {[
              { src: "/images/custom/5.jpeg", title: "Custom Jersey Venpuz FC", tag: "Jersey" },
              { src: "/images/custom/6.jpeg", title: "Custom Jacket Satuan Pengamanan", tag: "Jacket" },
              { src: "/images/custom/7.jpeg", title: "Custom Tee Dosmon Racing", tag: "Kaos" },
              { src: "/images/custom/8.jpeg", title: "Custom Jersey Secondary School FC", tag: "Jersey" },
              { src: "/images/custom/1.jpeg", title: "Custom Tee The Girls Gang", tag: "Kaos" },
              { src: "/images/custom/9.jpeg", title: "Custom Jersey Baret Biru", tag: "Jersey" },
            ].map((item) => (
              <Link key={item.src} href="/custom" className="card group">
                <div className="aspect-[4/5] relative overflow-hidden bg-[var(--p-surface)]">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium truncate">{item.title}</h3>
                  <span
                    className="text-[10px] tracking-wider uppercase px-2 py-0.5 bg-white/10 shrink-0"
                    style={{ color: "var(--p-muted)" }}
                  >
                    {item.tag}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CARA ORDER CUSTOM (4 LANGKAH) ──────────────────────────────── */}
      <section data-inv="" className="!min-h-0 py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12">
            <p
              className="text-xs tracking-[0.2em] uppercase mb-3"
              style={{ color: "var(--p-inv-muted)" }}
            >
              Alur Pemesanan
            </p>
            <h2 style={{ color: "var(--p-inv-ink)" }}>
              4 Langkah Mudah Order Custom
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Hitung Estimasi",
                desc: "Pilih jenis produk, bahan, teknik cetak, dan jumlah per ukuran di halaman Kalkulator.",
              },
              {
                step: "02",
                title: "Kirim Desain ke WA",
                desc: "Klik tombol pesan untuk mengirim rincian estimasi dan file desain/mockup ke admin.",
              },
              {
                step: "03",
                title: "DP & Produksi",
                desc: "Setelah desain dan ukuran disepakati, lakukan DP dan pesanan langsung masuk produksi.",
              },
              {
                step: "04",
                title: "QC & Pengiriman",
                desc: "Setiap hasil sablon dan jahitan dicek sebelum dikirim ke alamat Anda di seluruh Indonesia.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 border border-black/10"
                style={{
                  background: "var(--p-inv-surface)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <p
                  className="text-xs tracking-[0.2em] uppercase mb-4 font-medium"
                  style={{ color: "var(--p-inv-accent)" }}
                >
                  Step {item.step}
                </p>
                <h3
                  className="text-lg mb-2"
                  style={{ color: "var(--p-inv-ink)" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm" style={{ color: "var(--p-inv-muted)" }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA CLOSE ─────────────────────────────────────────────────── */}
      <section className="!min-h-0 py-24 md:py-32 border-t border-[var(--p-surface)]">
        <div className="wrap text-center">
          <h2 className="mb-6">Siap produksi untuk tim atau brand kamu?</h2>
          <p
            className="text-lg max-w-lg mx-auto mb-10"
            style={{ color: "var(--p-muted)" }}
          >
            Minimal order mulai 12 pcs. Dijahit dan disablon langsung di
            workshop STANMORE dengan kontrol kualitas ketat.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/custom" className="btn btn-primary">
              Hitung Harga Custom
            </Link>
            <Link href="/shop" className="btn btn-secondary">
              Lihat Paket Custom
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
