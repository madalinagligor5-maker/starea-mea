/* ==========================================================================
   Starea Mea — layout-ul rădăcină: tipografia + metă PWA + atmosfera
   ========================================================================== */

import type { Metadata, Viewport } from "next";
import "./globals.css";

// Fonturile se încarcă ca CSS variables de la Google Fonts.
// Nu folosim next/font/google ca să evităm subsetele care strică
// diacriticele românești — încărcăm fontul întreg prin <link> în head.

export const metadata: Metadata = {
  title: {
    default: "Starea Mea — un minut pentru claritate, calm și echilibru",
    template: "%s — Starea Mea",
  },
  description:
    "Răspunde zilnic la «Cum te simți?» și primești un citat personalizat pentru starea emoțională de azi. Un ritual de un minut, nu terapie.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    siteName: "Starea Mea",
    title: "Starea Mea — claritate, calm, echilibru",
    description:
      "Răspunde zilnic la «Cum te simți?» și primești un citat pentru starea de azi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Starea Mea",
    description:
      "Răspunde zilnic la «Cum te simți?» și primești un citat pentru starea de azi.",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#E7E1D6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ro">
      <head>
        {/* Încărcare fonturi din spec (3.3) — nicio font intermedie */}
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400;1,9..144,500&family=Sora:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {/* PWA theme-color pentru mobile Safari / Android Chrome */}
        <meta name="theme-color" content="#E7E1D6" />
      </head>
      <body className="min-h-dvh">
        {/* Atmosfera e montată o singură dată, la nivel de app */}
        {children}
      </body>
    </html>
  );
}
