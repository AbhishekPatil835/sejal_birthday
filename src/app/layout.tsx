import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";

const editorialFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-editorial",
  display: "swap",
});

const interfaceFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-interface",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sejal's Birthday",
  description: "A birthday surprise for Sejal.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${editorialFont.variable} ${interfaceFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
