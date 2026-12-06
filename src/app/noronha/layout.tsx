import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "DAYOFF · Noronha Edition",
  description:
    "Mergulho, canoa havaiana, trilhas e a mesa da ilha. Monte sua jornada em Fernando de Noronha. Projeto conceitual da AERA.",
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function NoronhaLayout({ children }: { children: React.ReactNode }) {
  return <div data-edition="noronha">{children}</div>;
}
