import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeScript } from "@/components/theme-script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" }
  ]
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nexpos.com"),
  title: "NexPOS — Run Your Entire Business From One Platform",
  description:
    "NexPOS helps growing businesses increase efficiency, control costs, and scale with confidence. Unified POS, inventory, finance, CRM, and operations—built for real-world results.",
  keywords: ["ERP SaaS", "POS software", "inventory management", "restaurant cost control", "pharmacy compliance", "MENA"],
  alternates: {
    canonical: "/",
    languages: {
      en: "/en",
      ar: "/ar"
    }
  },
  openGraph: {
    title: "NexPOS ERP SaaS",
    description: "One unified business platform from your first sale to your hundredth location.",
    url: "https://nexpos.com",
    siteName: "NexPOS",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "NexPOS ERP SaaS",
    description: "POS + Inventory + Accounting + CRM + HR + Cost Control in one platform."
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${inter.variable} ${notoArabic.variable} ${jetbrainsMono.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
