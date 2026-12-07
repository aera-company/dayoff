import { Nav } from "@/components/dayoff/Nav";
import { Panels } from "@/components/dayoff/Panels";
import { Beyond } from "@/components/noronha/Beyond";
import { Builder } from "@/components/noronha/Builder";
import { Collection } from "@/components/noronha/Collection";
import { Connections } from "@/components/noronha/Connections";
import { Drop } from "@/components/noronha/Drop";
import { FilmSection } from "@/components/noronha/FilmSection";
import { NoronhaFinal } from "@/components/noronha/Final";
import { NoronhaHero } from "@/components/noronha/Hero";
import { JourneyDays } from "@/components/noronha/JourneyDays";
import { IslandProvider } from "@/lib/island-store";

export default function NoronhaPage() {
  return (
    <IslandProvider>
      <a href="#beyond" className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-acid focus:px-4 focus:py-3 focus:text-midnight">
        Pular para o conteúdo
      </a>
      <Nav />
      <main>
        <NoronhaHero />
        <Beyond />
        <Collection />
        <JourneyDays />
        <Builder />
        <Connections />
        <Drop />
        <FilmSection />
        <NoronhaFinal />
      </main>
      <Panels />
    </IslandProvider>
  );
}
