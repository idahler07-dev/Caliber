import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/motion-provider";
import { en } from "@/messages/en";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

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
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <MotionProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className:
                "rounded-[14px] border border-border bg-white text-ink shadow-[var(--sh-md)] font-sans text-sm",
            }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
