import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/dayoff/Nav";
import { Panels } from "@/components/dayoff/Panels";
import { Supply } from "@/components/dayoff/Supply";
import { Drop } from "@/components/noronha/Drop";

/* DAYOFF SUPPLY · as duas coleções numa rota só. Cada destino continua com
   a sua coleção na própria página; aqui elas convivem. Sacola única, sem
   checkout. Produtos, variantes e coleções em src/config/supply.ts e
   src/config/noronha/supply.ts (uma coleção nova entra como mais um arquivo). */
const title = "DAYOFF Supply · Summer Drop e Island Drop";
const description = "As coleções da DAYOFF: Summer Drop (Rio & Angra) e Island Drop (Noronha). Coleção conceitual, sem checkout. Projeto da AERA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/supply" },
  openGraph: { title, description, type: "website", locale: "pt_BR", images: [{ url: "/media/noronha/img/n18.webp", alt: "DAYOFF Supply" }] },
};

export default function SupplyPage() {
  return (
    <>
      <Nav />
      <main>
        <section className="bg-midnight px-4 pb-14 pt-28 text-salt md:px-8 md:pb-20 md:pt-40">
          <p className="label flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-sunburn" /><span className="h-2 w-2 rounded-full bg-acid" />DAYOFF Supply</p>
          <h1 className="display mt-8 text-[17vw] md:text-[11vw]">Made for<br />the escape<span className="text-acid">.</span></h1>
          <div className="mt-10 flex flex-col gap-6 border-t border-salt/25 pt-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[40ch] text-[17px] font-medium leading-snug text-salt/80">
              Duas coleções, um jeito de vestir o dia fora. Summer Drop nasceu no mar do Rio e de Angra; Island Drop, nas trilhas e na água de Noronha.
            </p>
            <nav aria-label="Coleções" className="flex flex-wrap gap-3">
              <Link href="#summer-drop" className="label inline-flex h-11 items-center gap-2 rounded-full border border-salt/40 px-5 hover:border-sunburn hover:text-sunburn"><span className="h-2 w-2 rounded-full bg-sunburn" />Summer Drop · Rio & Angra</Link>
              <Link href="#island-drop" className="label inline-flex h-11 items-center gap-2 rounded-full border border-salt/40 px-5 hover:border-acid hover:text-acid"><span className="h-2 w-2 rounded-full bg-acid" />Island Drop · Noronha</Link>
            </nav>
          </div>
        </section>
        <Supply id="summer-drop" season="SUMMER DROP" name="Rio & Angra" />
        <div className="h-px bg-midnight/15" />
        <Drop id="island-drop" />
        <p className="label bg-salt px-4 pb-16 text-midnight/55 md:px-8">Coleções conceituais · preços demonstrativos · sem checkout nesta fase · imagens geradas com IA</p>
      </main>
      <Panels />
    </>
  );
}
