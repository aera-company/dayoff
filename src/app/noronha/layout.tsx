import type { Metadata, Viewport } from "next";

const title = "DAYOFF · Noronha Edition · Go wild. Feel free.";
const description =
  "Uma outra maneira de viver Fernando de Noronha: mergulho, canoa havaiana, trilhas, passeio de barco e a mesa da ilha. Monte a sua jornada. Projeto conceitual da AERA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/noronha" },
  openGraph: { title, description, type: "website", locale: "pt_BR", images: [{ url: "/media/noronha/film/poster.jpg", width: 1920, height: 1080, alt: "DAYOFF Noronha Edition" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/media/noronha/film/poster.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function NoronhaLayout({ children }: { children: React.ReactNode }) {
  return <div data-edition="noronha">{children}</div>;
}
