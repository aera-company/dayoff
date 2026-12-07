"use client";

import { useState } from "react";
import { actById } from "@/config/noronha/activities";
import { INSPIRATION, INSPIRATION_PRESET } from "@/config/noronha/journeys";
import { useIsland } from "@/lib/island-store";
import { scrollToId, useDayoff } from "@/lib/store";
import { Cta, Tag } from "../dayoff/ui";
import { Clip } from "./media";

/* SECTION · THE ISLAND JOURNEY · capítulo Acid Sun.
   Quatro dias como uma tira de filme: o dia em foco abre, os outros ficam
   em fatias. Prepara o visitante para o builder e leva a inspiração para lá. */
export function JourneyDays() {
  const [open, setOpen] = useState(1);
  const { journey, patch } = useIsland();
  const { notify } = useDayoff();

  const apply = () => {
    const picks: Record<string, number> = {};
    for (const id of Object.keys(INSPIRATION_PRESET.days)) picks[id] = journey.people;
    patch({ arrive: "", leave: "", nights: INSPIRATION_PRESET.nights, picks, pin: INSPIRATION_PRESET.days });
    notify("Jornada de inspiração aplicada");
    scrollToId("builder");
  };

  return (
    <section id="journey" className="bg-acid px-4 pb-20 pt-24 text-midnight md:px-8 md:pb-28 md:pt-36">
      <Tag>The Island Journey</Tag>
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="display text-[14.5vw] md:text-[8.4vw]">Four days.<br />One way in.</h2>
        <p className="max-w-[36ch] text-[17px] font-semibold leading-snug md:pb-3 md:text-right">
          Um jeito de juntar as experiências numa viagem. É inspiração, não roteiro fechado: no builder você muda tudo.
        </p>
      </div>

      <ol className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:mx-0 md:mt-14 md:h-[68svh] md:min-h-[480px] md:gap-2 md:overflow-visible md:px-0">
        {INSPIRATION.map((d, i) => {
          const on = open === i;
          return (
            <li
              key={d.index}
              className={`relative w-[82vw] shrink-0 snap-center overflow-hidden rounded-[6px] bg-midnight text-salt transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] md:w-auto md:min-w-0 md:shrink md:basis-0 ${on ? "md:grow-[5]" : "md:grow"}`}
              onMouseEnter={() => setOpen(i)}
            >
              <button type="button" onClick={() => setOpen(i)} aria-expanded={on} className="block h-full w-full text-left" aria-label={`Day ${d.index}: ${d.title}`}>
                <div className="relative aspect-[4/5] md:aspect-auto md:h-full">
                  <Clip id={d.clip!} active={on} label={d.alt} className={`transition-[filter] duration-700 ${on ? "" : "md:grayscale md:brightness-75"}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/10 to-midnight/35" />
                  <p className="label absolute left-4 top-4 flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-acid" />Day {d.index}</p>
                  <div className={`absolute inset-x-4 bottom-4 md:transition-opacity md:duration-500 ${on ? "" : "md:opacity-0"}`}>
                    <h3 className="display text-[9vw] md:text-[3.3vw]">{d.title}<span className="text-acid">.</span></h3>
                    <p className="mt-3 max-w-[32ch] text-[15px] font-medium leading-snug text-salt/85">{d.text}</p>
                    <ul className="label mt-4 flex flex-wrap gap-2">
                      {d.acts.map((a) => <li key={a} className="rounded-full border border-salt/40 px-3 py-1.5">{actById(a)!.name}</li>)}
                    </ul>
                  </div>
                  <p aria-hidden className={`display absolute bottom-4 left-4 hidden text-[4vw] md:block md:transition-opacity md:duration-300 ${on ? "md:opacity-0" : ""}`}>{d.index}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="label max-w-[60ch] leading-relaxed text-midnight/70">Exemplo conceitual. Horários, operadores e disponibilidade são confirmados caso a caso.</p>
        <Cta tone="midnight" onClick={apply}>Começar por esta jornada</Cta>
      </div>
    </section>
  );
}
