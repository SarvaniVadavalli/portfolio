import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { BackgroundBlobs } from "@/components/BackgroundBlobs";
import { LazyExtras } from "@/components/LazyExtras";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TopBar } from "@/components/TopBar";
import { profile } from "@/data/profile";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${profile.name} — Developer Portfolio`,
  description: `${profile.role} ${profile.intro}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${GeistSans.variable} ${GeistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-bg text-text font-sans">
        <ThemeProvider>
          <BackgroundBlobs />
          <LazyExtras />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-text"
          >
            Skip to content
          </a>
          <TopBar />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[960px] px-4 sm:px-6"
          >
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
