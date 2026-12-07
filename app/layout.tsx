export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Caveat, Fraunces, Special_Elite, Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import "./globals.css";

const caveat = Caveat({
  variable: "--font-handwritten",
  weight: "500",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-heading",
  weight: "600",
  subsets: ["latin"],
});

const specialElite = Special_Elite({
  variable: "--font-mono",
  weight: "400",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Todos mis libros",
  description: "Una página para mí, para todos mis libros",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${caveat.variable} ${fraunces.variable} ${specialElite.variable} ${inter.variable}`}>
      <body>
        <SessionProvider>
          <Navbar />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
