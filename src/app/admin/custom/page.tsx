"use client";

import { useEffect, useState } from "react";
import type { CustomPricingConfig } from "@/lib/custom-pricing";

export default function AdminCustomPricingPage() {
  const [config, setConfig] = useState<CustomPricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/custom-pricing")
      .then((r) => r.json())
      .then((d) => setConfig(d.config ?? null))
      .catch(() => setError("Gagal memuat konfigurasi"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/admin/custom-pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfig(data.config);
        setMessage("Harga custom berhasil disimpan dan langsung aktif di /custom.");
      } else {
        setError(data.error ?? "Gagal menyimpan");
      }
    } catch {
      setError("Terjadi gangguan jaringan");
    }
    setSaving(false);
  };

  const handleReset = async () => {
    if (!confirm("Kembalikan semua harga custom ke patokan awal?")) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/custom-pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfig(data.config);
        setMessage("Harga dikembalikan ke patokan awal.");
      }
    } catch {
      setError("Gagal reset harga");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!config) {
    return <p className="text-sm text-[var(--p-accent)]">{error || "Data kosong"}</p>;
  }

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Auto-Calculate
          </p>
          <h1 className="text-2xl">Custom Pricing</h1>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="btn btn-secondary text-xs"
        >
          Reset ke Patokan Awal
        </button>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-8">
        {/* Products */}
        <section className="!min-h-0 !py-0 flex flex-col gap-4">
          <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
            1. Harga Dasar Produk, Bahan &amp; Ukuran
          </h2>
          {config.products.map((prod, pIdx) => (
            <div
              key={prod.id}
              className="bg-[var(--p-surface)] p-5 flex flex-col gap-4"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    value={prod.name}
                    onChange={(e) => {
                      const products = [...config.products];
                      products[pIdx] = { ...prod, name: e.target.value };
                      setConfig({ ...config, products });
                    }}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                    Harga Dasar (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={prod.basePrice}
                    onChange={(e) => {
                      const products = [...config.products];
                      products[pIdx] = {
                        ...prod,
                        basePrice: Number(e.target.value) || 0,
                      };
                      setConfig({ ...config, products });
                    }}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                    Estimasi Pengerjaan
                  </label>
                  <input
                    type="text"
                    value={prod.leadTimeDays}
                    onChange={(e) => {
                      const products = [...config.products];
                      products[pIdx] = { ...prod, leadTimeDays: e.target.value };
                      setConfig({ ...config, products });
                    }}
                    className="admin-input"
                  />
                </div>
              </div>

              {/* Materials */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--p-muted)] mb-2">
                  Pilihan Bahan (+ Tambahan Harga / pcs)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {prod.materials.map((mat, mIdx) => (
                    <div
                      key={mat.id}
                      className="bg-[var(--p-bg)] p-2.5 border border-white/10 flex flex-col gap-2"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      <input
                        type="text"
                        value={mat.name}
                        onChange={(e) => {
                          const products = [...config.products];
                          const materials = [...prod.materials];
                          materials[mIdx] = { ...mat, name: e.target.value };
                          products[pIdx] = { ...prod, materials };
                          setConfig({ ...config, products });
                        }}
                        className="admin-input text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        value={mat.extraPrice}
                        onChange={(e) => {
                          const products = [...config.products];
                          const materials = [...prod.materials];
                          materials[mIdx] = {
                            ...mat,
                            extraPrice: Number(e.target.value) || 0,
                          };
                          products[pIdx] = { ...prod, materials };
                          setConfig({ ...config, products });
                        }}
                        className="admin-input text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Size surcharges */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--p-muted)] mb-2">
                  Tambahan Harga Ukuran (+ Rp / pcs)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {prod.sizes.map((sz, sIdx) => (
                    <div
                      key={sz.label}
                      className="bg-[var(--p-bg)] p-2 border border-white/10"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      <span className="block text-[10px] text-[var(--p-muted)] mb-1">
                        {sz.label}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={sz.extraPrice}
                        onChange={(e) => {
                          const products = [...config.products];
                          const sizes = [...prod.sizes];
                          sizes[sIdx] = {
                            ...sz,
                            extraPrice: Number(e.target.value) || 0,
                          };
                          products[pIdx] = { ...prod, sizes };
                          setConfig({ ...config, products });
                        }}
                        className="admin-input text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Print Methods */}
        <div
          className="bg-[var(--p-surface)] p-5 flex flex-col gap-3"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
            2. Teknik Cetak (+ Rp / pcs)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {config.printMethods.map((pm, idx) => (
              <div
                key={pm.id}
                className="bg-[var(--p-bg)] p-3 border border-white/10 flex flex-col gap-2"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                <input
                  type="text"
                  value={pm.name}
                  onChange={(e) => {
                    const printMethods = [...config.printMethods];
                    printMethods[idx] = { ...pm, name: e.target.value };
                    setConfig({ ...config, printMethods });
                  }}
                  className="admin-input text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={pm.extraPrice}
                  onChange={(e) => {
                    const printMethods = [...config.printMethods];
                    printMethods[idx] = {
                      ...pm,
                      extraPrice: Number(e.target.value) || 0,
                    };
                    setConfig({ ...config, printMethods });
                  }}
                  className="admin-input text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Print Positions */}
        <div
          className="bg-[var(--p-surface)] p-5 flex flex-col gap-3"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
            3. Titik Cetak (+ Rp / pcs)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {config.printPositions.map((pos, idx) => (
              <div
                key={pos.id}
                className="bg-[var(--p-bg)] p-3 border border-white/10 flex flex-col gap-2"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                <input
                  type="text"
                  value={pos.name}
                  onChange={(e) => {
                    const printPositions = [...config.printPositions];
                    printPositions[idx] = { ...pos, name: e.target.value };
                    setConfig({ ...config, printPositions });
                  }}
                  className="admin-input text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={pos.extraPrice}
                  onChange={(e) => {
                    const printPositions = [...config.printPositions];
                    printPositions[idx] = {
                      ...pos,
                      extraPrice: Number(e.target.value) || 0,
                    };
                    setConfig({ ...config, printPositions });
                  }}
                  className="admin-input text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Discount Tiers */}
        <div
          className="bg-[var(--p-surface)] p-5 flex flex-col gap-3"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
            4. Diskon Grosir Otomatis
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {config.discountTiers.map((tier, idx) => (
              <div
                key={idx}
                className="bg-[var(--p-bg)] p-3 border border-white/10 grid grid-cols-2 gap-2"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                <div>
                  <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                    Min. Qty
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tier.minQty}
                    onChange={(e) => {
                      const discountTiers = [...config.discountTiers];
                      discountTiers[idx] = {
                        ...tier,
                        minQty: Number(e.target.value) || 1,
                      };
                      setConfig({ ...config, discountTiers });
                    }}
                    className="admin-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                    Diskon (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={tier.discountPercent}
                    onChange={(e) => {
                      const discountTiers = [...config.discountTiers];
                      discountTiers[idx] = {
                        ...tier,
                        discountPercent: Number(e.target.value) || 0,
                      };
                      setConfig({ ...config, discountTiers });
                    }}
                    className="admin-input text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-[var(--p-accent)]" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="text-xs text-green-400" role="status">
            {message}
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Harga Custom"}
          </button>
        </div>
      </form>
    </div>
  );
}
