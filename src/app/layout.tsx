import type { Metadata } from "next";
import { Anek_Bangla } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const anekBangla = Anek_Bangla({
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-anek-bangla",
});

// Set by Vercel, without the protocol.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(productionHost ? `https://${productionHost}` : "http://localhost:3000"),
  title: "Yemico | Fresh produce",
  description: "A demo shop for fresh produce, sold by the kilogram with cash on delivery.",
  // Next.js adds the title and description of each page, and the image from opengraph-image.png.
  openGraph: { type: "website", siteName: "Yemico" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={anekBangla.variable}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
