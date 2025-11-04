import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Raster Algorithm Visualizer",
  description: "Visualisasi langkah demi langkah untuk DDA, Bresenham, dan Midpoint Circle.",
};

const navItems = [
  { href: "/compare", label: "Compare" },
  { href: "/editor", label: "Editor" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground`}>
        <div className="min-h-screen">
          <header className="border-b border-border bg-card/60 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
              <Link href="/compare" className="text-lg font-semibold">
                Visualizer
              </Link>
              <div className="flex items-center gap-3 text-sm">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </header>
          <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
