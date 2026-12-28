"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Custom Calculator", href: "/custom" },
  { label: "Paket Custom", href: "/shop" },
  { label: "Custom Jersey", href: "/custom?product=jersey" },
  { label: "Custom Kaos", href: "/custom?product=kaos" },
  { label: "Custom Hoodie", href: "/custom?product=hoodie" },
  { label: "Custom Bendera", href: "/custom?product=bendera" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const { totalItems } = useCart();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
        style={{ background: "rgba(10,10,10,0.85)", backdropFilter: "blur(12px)" }}
      >
        <nav className="wrap grid grid-cols-3 items-center h-18 sm:h-20">
          {/* Left: Sidebar trigger */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="sidebar-nav"
              aria-label="Open navigation menu"
              className="w-11 h-11 -ml-2 flex flex-col justify-center items-center gap-1.5 text-[var(--p-ink)] hover:text-[var(--p-accent)] transition-colors cursor-pointer"
            >
              <span className="block w-5 h-px bg-current" />
              <span className="block w-5 h-px bg-current" />
              <span className="block w-3.5 h-px bg-current self-start ml-3" />
            </button>
          </div>

          {/* Center: STANMORE Logo */}
          <div className="flex items-center justify-center">
            <Link href="/" className="flex items-center" aria-label="STANMORE Home">
              <Image
                src="/images/logo.png"
                alt="STANMORE"
                width={320}
                height={80}
                priority
                className="h-16 sm:h-20 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Right: Cart Icon */}
          <div className="flex items-center justify-end">
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative min-w-[44px] min-h-[44px] -mr-2 px-2 flex items-center justify-center gap-1.5 text-[var(--p-ink)] hover:text-[var(--p-accent)] transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <path d="M6 7h12l1 13H5L6 7Z" />
                <path d="M9 7V6a3 3 0 0 1 6 0v1" />
              </svg>
              <span className="text-xs font-medium tracking-wider tabular-nums">
                {totalItems}
              </span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs transition-opacity"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation Drawer */}
      <aside
        id="sidebar-nav"
        aria-label="Site navigation"
        aria-hidden={!open}
        className={`fixed top-0 left-0 bottom-0 z-50 w-full max-w-xs border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full pointer-events-none"
          }`}
        style={{ background: "var(--p-bg)" }}
      >
        <div>
          {/* Sidebar Header */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-[var(--p-surface)]">
            <Image
              src="/images/logo.png"
              alt="STANMORE"
              width={110}
              height={28}
              className="h-5 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="w-11 h-11 -mr-2 flex items-center justify-center text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Main Navigation Links */}
          <ul className="px-6 py-8 flex flex-col gap-2">
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between min-h-[44px] py-2 text-lg tracking-wider uppercase text-[var(--p-ink)] hover:text-[var(--p-accent)] transition-colors"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontStretch: "var(--display-stretch)",
                  }}
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[var(--p-muted)]">&rarr;</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Sidebar Footer Links */}
        <div className="px-6 py-8 border-t border-[var(--p-surface)] flex flex-col gap-3">
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="min-h-[44px] flex items-center text-sm tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors"
          >
            Account
          </Link>
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="min-h-[44px] flex items-center justify-between text-sm tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors"
          >
            <span>Cart</span>
            <span className="text-[var(--p-accent)] font-medium tabular-nums">{totalItems}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
