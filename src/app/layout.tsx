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

export const metadata: Metadata = {
  title: "Yemico | Fresh produce",
  description: "A demo shop for fresh produce, sold by the kilogram with cash on delivery.",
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
