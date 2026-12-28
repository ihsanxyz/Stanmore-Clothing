import type { Metadata } from "next";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "STANMORE | Streetwear for the Bold",
  description:
    "Sharp cuts, real fabric, no compromise. Streetwear that moves with you.",
  openGraph: {
    title: "STANMORE | Streetwear for the Bold",
    description:
      "Sharp cuts, real fabric, no compromise. Streetwear that moves with you.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-type="product" data-radius="sharp">
      <head>
        <meta name="page-type" content="product" />
        <meta name="site-kind" content="other" />
        <meta name="theme-color" content="#0a0a0a" />
        <link rel="stylesheet" href="/fonts/archivo.css" />
      </head>
      <body>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[var(--p-action)] focus:text-[var(--p-action-ink)] focus:px-4 focus:py-2">
            Skip to content
          </a>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
