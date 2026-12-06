import { Nav } from "@/components/dayoff/Nav";
import { Panels } from "@/components/dayoff/Panels";
import { IslandBuilder } from "@/components/noronha/IslandBuilder";
import { NoronhaHero } from "@/components/noronha/NoronhaHero";
import { Campaign, IslandExperiences, IslandSupply, IslandTable, NoronhaClosing } from "@/components/noronha/Sections";
import { IslandProvider } from "@/lib/island-store";

export default function NoronhaPage() {
  return (
    <IslandProvider>
      <a href="#campaign" className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-acid focus:px-4 focus:py-3 focus:text-midnight">
        Pular para o conteúdo
      </a>
      <Nav />
      <main>
        <NoronhaHero />
        <Campaign />
        <IslandExperiences />
        <IslandTable />
        <IslandBuilder />
        <IslandSupply />
        <NoronhaClosing />
      </main>
      <Panels />
    </IslandProvider>
  );
}
