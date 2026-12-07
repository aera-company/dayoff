import type { Metadata } from "next";
import { RioAngraPage } from "@/components/dayoff/RioAngraPage";

const title = "DAYOFF · Ocean Playground · Rio de Janeiro e Angra dos Reis";
const description =
  "Out of office. Into the ocean. Monte o seu dia no mar no Rio de Janeiro ou em Angra dos Reis. Projeto conceitual da AERA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/rio-angra" },
  openGraph: { title, description, type: "website", locale: "pt_BR", images: [{ url: "/media/film/poster.jpg", alt: "DAYOFF Ocean Playground" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/media/film/poster.jpg"] },
};

export default function RioAngra() {
  return <RioAngraPage />;
}
