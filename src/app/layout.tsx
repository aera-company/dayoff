import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { DayoffProvider } from "@/lib/store";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DAYOFF · Ocean Playground",
  description:
    "Out of office. Into the ocean. Monte o seu dia no mar no Rio de Janeiro ou em Angra dos Reis. Projeto conceitual da AERA.",
  // na Vercel usa o domínio de produção do projeto; no dev, a porta local
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3110",
  ),
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F5F2E9",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="relative min-h-full bg-salt text-midnight">
        <SmoothScrollProvider>
          <DayoffProvider>{children}</DayoffProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
