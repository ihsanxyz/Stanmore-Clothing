import type { Metadata } from "next";
import Link from "next/link";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Admin | STANMORE",
  description: "STANMORE Admin Dashboard",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="min-h-screen flex" style={{ paddingTop: "72px" }}>
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-56 bg-[var(--p-surface)] border-r border-white/10 fixed top-[72px] bottom-0 left-0 z-30">
          <div className="p-4 border-b border-white/10">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--p-accent)]">
              Admin Panel
            </p>
          </div>
          <nav className="flex flex-col gap-1 p-3 flex-1">
            <SidebarLink href="/admin" label="Dashboard" />
            <SidebarLink href="/admin/custom-orders" label="Custom Orders" />
            <SidebarLink href="/admin/orders" label="Orders" />
            <SidebarLink href="/admin/products" label="Products" />
            <SidebarLink href="/admin/categories" label="Categories" />
            <SidebarLink href="/admin/custom" label="Custom Pricing" />
            <SidebarLink href="/admin/customers" label="Customers" />
          </nav>
          <div className="p-4 border-t border-white/10">
            <Link
              href="/"
              className="text-xs tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors"
            >
              Back to Store
            </Link>
          </div>
        </aside>

        {/* Mobile nav */}
        <div className="md:hidden fixed top-[72px] left-0 right-0 z-30 bg-[var(--p-surface)] border-b border-white/10 overflow-x-auto">
          <div className="flex gap-1 p-2 min-w-max">
            <MobileLink href="/admin" label="Dashboard" />
            <MobileLink href="/admin/custom-orders" label="Custom Orders" />
            <MobileLink href="/admin/orders" label="Orders" />
            <MobileLink href="/admin/products" label="Products" />
            <MobileLink href="/admin/categories" label="Categories" />
            <MobileLink href="/admin/custom" label="Custom Pricing" />
            <MobileLink href="/admin/customers" label="Customers" />
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 md:ml-56 w-full">
          <div className="p-6 sm:p-8 md:p-10 pt-16 md:pt-6">{children}</div>
        </div>
      </div>
    </AdminGuard>
  );
}

function SidebarLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="px-3 py-2.5 text-sm text-[var(--p-muted)] hover:text-[var(--p-ink)] hover:bg-white/5 transition-colors"
      style={{ borderRadius: "var(--radius-sm)" }}
    >
      {label}
    </Link>
  );
}

function MobileLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="px-3 py-2 text-xs tracking-wider uppercase text-[var(--p-muted)] hover:text-[var(--p-ink)] whitespace-nowrap"
    >
      {label}
    </Link>
  );
}
