import type { Metadata } from "next";
import { Nav } from "@/components/dayoff/Nav";
import { Panels } from "@/components/dayoff/Panels";
import { Hub } from "@/components/hub/Hub";

/* Raiz do site: o hub de destinos. Rio e Angra em /rio-angra,
   Noronha em /noronha. Links antigos (/#d=, /#j=) são encaminhados pelo Hub. */
const title = "DAYOFF · Ocean Playground · Choose your water";
const description =
  "Uma marca, dois mares. Um dia no mar no Rio de Janeiro e em Angra dos Reis, ou uma jornada em Fernando de Noronha. Projeto conceitual da AERA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "pt_BR", images: [{ url: "/media/noronha/hero/hero_desktop_poster.jpg", alt: "DAYOFF" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/media/noronha/hero/hero_desktop_poster.jpg"] },
};

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hub />
      </main>
      <Panels />
    </>
  );
}
