import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quickeee Store",
  description:
    "A considered 5-screen shopping flow built with Next.js App Router.",
  other: {
    "color-scheme": "light",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FAF8F5] font-sans text-neutral-950 antialiased selection:bg-[#E05A2B]/20 selection:text-neutral-950">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-20">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
