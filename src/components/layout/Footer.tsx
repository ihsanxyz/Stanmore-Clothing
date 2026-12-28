import Link from "next/link";
import { WHATSAPP_ADMIN_NUMBER } from "@/lib/payment-config";

export function Footer() {
  const year = 2026;

  return (
    <footer
      className="border-t border-[var(--p-surface)]"
      style={{ background: "var(--p-bg)" }}
    >
      <div className="wrap py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand column */}
          <div className="md:col-span-1">
            <p
              className="text-lg tracking-[0.15em] uppercase mb-4"
              style={{
                fontFamily: "var(--font-display)",
                fontStretch: "var(--display-stretch)",
                fontWeight: 600,
              }}
            >
              STANMORE
            </p>
            <p className="text-sm" style={{ color: "var(--p-muted)" }}>
              Custom Apparel &amp; Sports Printing.<br />
              Kp. Gandoang RT 02/08, Desa Karang Mukti.
            </p>
          </div>

          {/* Layanan Custom column */}
          <div>
            <h4
              className="text-xs tracking-[0.1em] uppercase mb-4"
              style={{ color: "var(--p-muted)" }}
            >
              Layanan Custom
            </h4>
            <ul className="flex flex-col gap-3 text-sm">
              <li><Link href="/custom?product=kaos" className="hover:text-[var(--p-accent)] transition-colors">Custom Kaos</Link></li>
              <li><Link href="/custom?product=hoodie" className="hover:text-[var(--p-accent)] transition-colors">Custom Hoodie</Link></li>
              <li><Link href="/custom?product=jersey" className="hover:text-[var(--p-accent)] transition-colors">Custom Jersey</Link></li>
              <li><Link href="/custom?product=workshirt" className="hover:text-[var(--p-accent)] transition-colors">Kemeja / PDH / PDL</Link></li>
              <li><Link href="/custom?product=bendera" className="hover:text-[var(--p-accent)] transition-colors">Bendera Printing</Link></li>
            </ul>
          </div>

          {/* Informasi column */}
          <div>
            <h4
              className="text-xs tracking-[0.1em] uppercase mb-4"
              style={{ color: "var(--p-muted)" }}
            >
              Informasi
            </h4>
            <ul className="flex flex-col gap-3 text-sm">
              <li><Link href="/custom" className="hover:text-[var(--p-accent)] transition-colors">Kalkulator Harga</Link></li>
              <li><Link href="/shop" className="hover:text-[var(--p-accent)] transition-colors">Paket Custom Siap Pesan</Link></li>
              <li><Link href="/custom#size-chart" className="hover:text-[var(--p-accent)] transition-colors">Size Chart</Link></li>
              <li><Link href="/custom#pricelist" className="hover:text-[var(--p-accent)] transition-colors">Pricelist Resmi</Link></li>
            </ul>
          </div>

          {/* Contact column */}
          <div>
            <h4
              className="text-xs tracking-[0.1em] uppercase mb-4"
              style={{ color: "var(--p-muted)" }}
            >
              Kontak Workshop
            </h4>
            <ul className="flex flex-col gap-3 text-sm" style={{ color: "var(--p-muted)" }}>
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_ADMIN_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--p-ink)] transition-colors"
                >
                  WhatsApp: 0857-7400-7772
                </a>
              </li>
              <li>Kp. Gandoang RT 02/08, Karang Mukti</li>
            </ul>
            <div className="flex flex-wrap gap-4 mt-6">
              <a
                href="https://instagram.com/dlstanmore.co"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors text-xs uppercase tracking-wide"
              >
                @dlstanmore.co
              </a>
              <a
                href="https://instagram.com/stanmore_sport"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--p-muted)] hover:text-[var(--p-ink)] transition-colors text-xs uppercase tracking-wide"
              >
                @stanmore_sport
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-16 pt-6 border-t border-[var(--p-surface)] flex flex-col md:flex-row justify-between items-center gap-4 text-xs"
          style={{ color: "var(--p-muted)" }}
        >
          <p>&copy; {year} STANMORE. Custom Apparel &amp; Printing.</p>
          <p>Minimum order 12 pcs untuk produksi custom.</p>
        </div>
      </div>
    </footer>
  );
}
