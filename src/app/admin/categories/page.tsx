"use client";

import { useEffect, useState } from "react";

type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  _count: { products: number };
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setName("");
    setSlug("");
    setDescription("");
  };

  const handleEdit = (cat: CategoryRow) => {
    setEditId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const body = { name, slug, description };

    const res = editId
      ? await fetch(`/api/admin/categories/${editId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      : await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

    if (res.ok) {
      resetForm();
      loadCategories();
    }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus kategori ini?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) loadCategories();
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
            Catalog
          </p>
          <h1 className="text-2xl">Categories</h1>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="btn btn-primary text-xs"
        >
          Add Category
        </button>
      </div>

      {/* Inline form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--p-surface)] p-6 mb-8 flex flex-col gap-4"
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <h3 className="text-sm font-medium">
            {editId ? "Edit Kategori" : "Kategori Baru"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nama"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editId) {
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
            <input
              type="text"
              placeholder="Slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="admin-input"
            />
          </div>
          <input
            type="text"
            placeholder="Deskripsi (opsional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="admin-input"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary text-xs disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : editId ? "Update" : "Tambah"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="btn btn-secondary text-xs"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-[var(--p-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-[var(--p-muted)] py-10 text-center">
          Belum ada kategori.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Nama
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Slug
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Produk
                </th>
                <th className="pb-3 text-xs tracking-wider uppercase text-[var(--p-muted)] font-normal">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="py-3 font-medium">{cat.name}</td>
                  <td className="py-3 text-[var(--p-muted)]">{cat.slug}</td>
                  <td className="py-3">{cat._count.products}</td>
                  <td className="py-3 flex gap-3">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="text-xs text-[var(--p-accent)] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-xs text-[var(--p-muted)] hover:text-[var(--p-accent)] cursor-pointer"
                    >
                      Hapus
                    </button>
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
