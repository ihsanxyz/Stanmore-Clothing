"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";

type VariantForm = {
  id?: number;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  stock: number;
  sku: string;
};

type ImageForm = {
  id?: number;
  url: string;
  alt: string;
};

type CategoryOption = { id: number; name: string; slug: string };

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 1000;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak didukung"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Gagal membaca gambar"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membuka file"));
    reader.readAsDataURL(file);
  });
}

export default function AdminProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const isNew = id === "new";

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [variants, setVariants] = useState<VariantForm[]>([]);
  const [images, setImages] = useState<ImageForm[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  useEffect(() => {
    const promises: Promise<unknown>[] = [
      fetch("/api/admin/categories")
        .then((r) => r.json())
        .then((d) => {
          const cats = (d.categories ?? []) as CategoryOption[];
          setCategories(cats);
          if (isNew && cats.length > 0) {
            setCategoryId(cats[0].id);
          }
        }),
    ];

    if (!isNew) {
      promises.push(
        fetch(`/api/admin/products/${id}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.product) {
              const p = d.product;
              setName(p.name);
              setSlug(p.slug);
              setDescription(p.description ?? "");
              setCategoryId(p.categoryId);
              setPublished(p.published);
              setFeatured(p.featured);
              setVariants(
                (p.variants ?? []).map(
                  (v: {
                    id: number;
                    size: string;
                    color: string;
                    colorHex: string | null;
                    price: number;
                    stock: number;
                    sku: string;
                  }) => ({
                    id: v.id,
                    size: v.size,
                    color: v.color,
                    colorHex: v.colorHex ?? "#0a0a0a",
                    price: v.price,
                    stock: v.stock,
                    sku: v.sku,
                  })
                )
              );
              setImages(
                (p.images ?? []).map(
                  (img: { id: number; url: string; alt: string | null }) => ({
                    id: img.id,
                    url: img.url,
                    alt: img.alt ?? "",
                  })
                )
              );
            }
          })
      );
    }

    Promise.all(promises).finally(() => setLoading(false));
  }, [id, isNew]);

  const addVariantRow = () => {
    const code = (slug || "STM").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    setVariants((prev) => [
      ...prev,
      {
        size: "M",
        color: "Black",
        colorHex: "#0a0a0a",
        price: prev[0]?.price ?? 349000,
        stock: 10,
        sku: `${code}-BLK-${prev.length + 1}`,
      },
    ]);
  };

  const updateVariantField = <K extends keyof VariantForm>(
    index: number,
    field: K,
    value: VariantForm[K]
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const removeVariantRow = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const uploaded: ImageForm[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await compressImageToDataUrl(file);
        uploaded.push({ url: dataUrl, alt: name || file.name });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal upload gambar");
    } finally {
      e.target.value = "";
    }
  };

  const addImageByUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, { url: trimmed, alt: name || "Product photo" }]);
    setNewImageUrl("");
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");

    const body = {
      name,
      slug,
      description,
      categoryId,
      published,
      featured,
      variants: variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        size: v.size,
        color: v.color,
        colorHex: v.colorHex,
        price: Number(v.price) || 0,
        stock: Number(v.stock) || 0,
        sku: v.sku,
      })),
      images: images.map((img, idx) => ({
        ...(img.id ? { id: img.id } : {}),
        url: img.url,
        alt: img.alt || name,
        sortOrder: idx,
      })),
    };

    try {
      const res = isNew
        ? await fetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })
        : await fetch(`/api/admin/products/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });

      const data = await res.json();
      if (res.ok) {
        if (isNew) {
          router.push("/admin/products");
        } else {
          setSuccessMsg("Perubahan produk berhasil disimpan.");
          if (data.product?.variants) setVariants(data.product.variants);
          if (data.product?.images) setImages(data.product.images);
        }
      } else {
        setError(data.error ?? "Gagal menyimpan produk");
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm("Hapus produk ini? Aksi ini tidak bisa dikembalikan.")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      router.push("/admin/products");
    } else {
      setError(data.error ?? "Gagal menghapus produk");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          {isNew ? "New" : "Edit"}
        </p>
        <h1 className="text-2xl">{isNew ? "Tambah Produk" : name}</h1>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-8">
        {/* Basic Info */}
        <div
          className="bg-[var(--p-surface)] p-6 flex flex-col gap-5"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
            Informasi Produk
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nama Produk">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (isNew) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, "")
                        .replace(/\s+/g, "-")
                    );
                  }
                }}
                className="admin-input"
              />
            </Field>

            <Field label="Slug URL">
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="admin-input"
              />
            </Field>
          </div>

          <Field label="Deskripsi">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="admin-input resize-y"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <Field label="Kategori">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                required
                className="admin-input cursor-pointer"
              >
                <option value={0} disabled>
                  Pilih kategori
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex gap-6 min-h-[44px] items-center">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="accent-[var(--p-accent)]"
                />
                <span className="text-sm">Published (Tampil di Toko)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[var(--p-accent)]"
                />
                <span className="text-sm">Featured</span>
              </label>
            </div>
          </div>
        </div>

        {/* Photos Editor */}
        <div
          className="bg-[var(--p-surface)] p-6 flex flex-col gap-5"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
                Foto Produk ({images.length})
              </h2>
              <p className="text-xs text-[var(--p-muted)] mt-1">
                Foto pertama akan menjadi foto utama di katalog. Bisa upload langsung dari HP/laptop atau tempel URL gambar.
              </p>
            </div>
            <label className="btn btn-secondary text-xs cursor-pointer">
              + Upload Foto
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Atau tempel URL foto (https://...)"
              className="admin-input flex-1"
            />
            <button
              type="button"
              onClick={addImageByUrl}
              className="btn btn-secondary text-xs shrink-0"
            >
              Tambah URL
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="bg-[var(--p-bg)] border border-white/10 p-2 flex flex-col gap-2"
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <div className="aspect-[3/4] relative overflow-hidden bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.alt || name}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[9px] uppercase tracking-wider bg-[var(--p-accent)] text-white">
                        Utama
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        title="Geser kiri"
                      >
                        &larr;
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        title="Geser kanan"
                      >
                        &rarr;
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="px-2 py-1 text-[var(--p-accent)] hover:bg-white/5 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Variants Editor (Size, Color, Price, Stock) */}
        <div
          className="bg-[var(--p-surface)] p-6 flex flex-col gap-4"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm tracking-wider uppercase text-[var(--p-muted)]">
                Varian: Ukuran, Warna, Harga &amp; Stok ({variants.length})
              </h2>
              <p className="text-xs text-[var(--p-muted)] mt-1">
                Ubah harga (IDR), stok, ukuran, atau warna secara langsung.
              </p>
            </div>
            <button
              type="button"
              onClick={addVariantRow}
              className="btn btn-secondary text-xs"
            >
              + Tambah Varian
            </button>
          </div>

          {variants.length === 0 ? (
            <p className="text-xs text-[var(--p-muted)] py-4">
              Belum ada varian. Klik &ldquo;+ Tambah Varian&rdquo; untuk menambahkan ukuran &amp; harga.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-end bg-[var(--p-bg)] p-3 border border-white/10"
                  style={{ borderRadius: "var(--radius-sm)" }}
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      Size
                    </label>
                    <input
                      type="text"
                      required
                      value={v.size}
                      onChange={(e) =>
                        updateVariantField(idx, "size", e.target.value)
                      }
                      placeholder="S / M / L / XL"
                      className="admin-input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      Warna
                    </label>
                    <input
                      type="text"
                      required
                      value={v.color}
                      onChange={(e) =>
                        updateVariantField(idx, "color", e.target.value)
                      }
                      placeholder="Black"
                      className="admin-input"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      Hex
                    </label>
                    <input
                      type="color"
                      value={v.colorHex || "#0a0a0a"}
                      onChange={(e) =>
                        updateVariantField(idx, "colorHex", e.target.value)
                      }
                      className="w-full h-[44px] bg-transparent border border-white/15 cursor-pointer"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      Harga (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={v.price}
                      onChange={(e) =>
                        updateVariantField(idx, "price", Number(e.target.value))
                      }
                      className="admin-input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      Stok
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={v.stock}
                      onChange={(e) =>
                        updateVariantField(idx, "stock", Number(e.target.value))
                      }
                      className="admin-input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase text-[var(--p-muted)] mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) =>
                        updateVariantField(idx, "sku", e.target.value)
                      }
                      className="admin-input font-mono text-xs"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeVariantRow(idx)}
                      className="min-h-[44px] px-2 text-xs text-[var(--p-accent)] hover:bg-white/5 cursor-pointer"
                      title="Hapus varian"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p className="text-xs text-[var(--p-accent)]" role="alert">
            {error}
          </p>
        )}

        {successMsg && (
          <p className="text-xs text-green-400" role="status">
            {successMsg}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary disabled:opacity-50"
          >
            {saving
              ? "Menyimpan..."
              : isNew
                ? "Buat Produk"
                : "Simpan Perubahan"}
          </button>
          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              className="btn btn-secondary text-[var(--p-accent)] border-[var(--p-accent)]/30"
            >
              Hapus Produk
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}
