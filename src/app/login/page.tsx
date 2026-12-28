"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Gagal mendaftar");
          setLoading(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email atau password salah, atau database belum terhubung.");
        setLoading(false);
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="wrap pt-32 pb-24 min-h-[80vh] flex items-center justify-center">
      <div
        className="w-full max-w-md bg-[var(--p-surface)] p-8 sm:p-10"
        style={{ borderRadius: "var(--radius-md)" }}
      >
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)] mb-2">
          Account
        </p>
        <h1 className="text-2xl mb-6">
          {mode === "login" ? "Masuk ke STANMORE" : "Daftar Akun Baru"}
        </h1>

        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`min-h-[44px] text-xs tracking-widest uppercase cursor-pointer transition-colors ${
              mode === "login"
                ? "bg-[var(--p-ink)] text-[var(--p-bg)]"
                : "bg-[var(--p-bg)] text-[var(--p-muted)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`min-h-[44px] text-xs tracking-widest uppercase cursor-pointer transition-colors ${
              mode === "register"
                ? "bg-[var(--p-ink)] text-[var(--p-bg)]"
                : "bg-[var(--p-bg)] text-[var(--p-muted)]"
            }`}
            style={{ borderRadius: "var(--radius-sm)" }}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "register" && (
            <div>
              <label htmlFor="auth-name" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[46px] px-4 bg-[var(--p-bg)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
                style={{ borderRadius: "var(--radius-sm)" }}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[46px] px-4 bg-[var(--p-bg)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
              style={{ borderRadius: "var(--radius-sm)" }}
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs tracking-[0.12em] uppercase text-[var(--p-muted)] mb-2">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[46px] px-4 bg-[var(--p-bg)] text-[var(--p-ink)] border border-white/15 focus:outline-none focus:border-[var(--p-accent)]"
              style={{ borderRadius: "var(--radius-sm)" }}
            />
          </div>

          {error && (
            <p className="text-xs text-[var(--p-accent)]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full min-h-[50px] mt-2 disabled:opacity-50"
          >
            {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Buat Akun"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <Link href="/shop" className="text-xs tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)]">
            Lanjut belanja tanpa akun &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
