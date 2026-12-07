import { Nav } from "@/components/dayoff/Nav";
import { Hero } from "@/components/dayoff/Hero";
import { Experience } from "@/components/dayoff/Experience";
import { Playground } from "@/components/dayoff/Playground";
import { Yacht } from "@/components/dayoff/Yacht";
import { Configurator } from "@/components/dayoff/Configurator";
import { Destinations, Final, MoreWays } from "@/components/dayoff/Closing";
import { Supply } from "@/components/dayoff/Supply";
import { Panels } from "@/components/dayoff/Panels";
import { NoronhaChapter } from "@/components/dayoff/NoronhaChapter";

/* DAYOFF · Ocean Playground · Rio de Janeiro e Angra dos Reis.
   Mora em /rio-angra. Enquanto o hub de destinos não existe, a raiz (/)
   também mostra esta página. */
export function RioAngraPage() {
  return (
    <>
      <a href="#experience" className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-midnight focus:px-4 focus:py-3 focus:text-salt">
        Pular para o conteúdo
      </a>
      <Nav />
      <main>
        <Hero />
        <Experience />
        <Playground />
        <Yacht />
        <Configurator />
        <Destinations />
        <NoronhaChapter />
        <Supply />
        <MoreWays />
        <Final />
      </main>
      <Panels />
    </>
  );
}
