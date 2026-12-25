import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Sans, Source_Serif_4 } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/motion-provider";
import { en } from "@/messages/en";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
/* Serif only inside SAT reading passages (Bluebook parity, spec 01 section 2). */
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-serif-passage", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: `${en.brand.name} — ${en.brand.tagline}`,
    template: `%s | ${en.brand.name}`,
  },
  description: en.brand.subtitle,
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: `${en.brand.name} — ${en.brand.tagline}`,
    description: en.brand.subtitle,
    images: [{ url: "/brand/og.png", width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${serif.variable} ${instrument.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <MotionProvider>
          {children}
          <Toaster
            position="bottom-center"
            visibleToasts={1}
            duration={4000}
            toastOptions={{ unstyled: true, className: "caliber-toast" }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
