"use client";

import { useState } from "react";
import { scrollToId, useDayoff } from "@/lib/store";
import type { Config } from "@/lib/quote";
import { LoopVideo, Reveal, Tag, useMediaQuery } from "./ui";

type Territory = {
  id: string; name: string; line: string; text: string; clip: string;
  bg: string; ink: string; add: string; patch: Partial<Config>; step: string;
};

const TERRITORIES: Territory[] = [
  { id: "cruise", name: "Cruise", line: "Navegação e experiências privativas", text: "O barco é só seu. O roteiro também.", clip: "heroi", bg: "bg-salt", ink: "text-midnight", add: "Começar pelo barco", patch: {}, step: "step-destino" },
  { id: "ride", name: "Ride", line: "Jet skis e dois Seabobs personalizados", text: "Um laranja, um azul. Em cima da água ou dois metros abaixo dela.", clip: "frontal", bg: "bg-ocean", ink: "text-salt", add: "Adicionar os dois Seabobs", patch: { seabob: 2 }, step: "step-playground" },
  { id: "float", name: "Float", line: "Piscina flutuante, infláveis e relaxamento", text: "Uma piscina amarrada na popa. O mar inteiro em volta.", clip: "piscina", bg: "bg-acid", ink: "text-midnight", add: "Adicionar a Floating Pool", patch: { pool: true }, step: "step-playground" },
  { id: "celebrate", name: "Celebrate", line: "Gastronomia, encontros, festas e sunset", text: "Mesa posta, copo cheio e o sol descendo atrás do morro.", clip: "taste_b", bg: "bg-sunburn", ink: "text-salt", add: "Adicionar o Sunset", patch: { occasion: "sunset" }, step: "step-celebration" },
];

export function Playground() {
  const { patch, notify } = useDayoff();
  const [active, setActive] = useState(1);
  const desktop = useMediaQuery("(min-width: 1024px)");

  const add = (t: Territory) => {
    patch(t.patch);
    notify(Object.keys(t.patch).length ? `${t.name} entrou no seu DAYOFF` : "Vamos montar o seu dia");
    scrollToId("build");
  };

  return (
    <section id="playground" className="on-dark relative bg-midnight pb-6 pt-24 text-salt md:pt-36">
      <div className="flex flex-col gap-6 px-4 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <Reveal><Tag className="text-acid">Quatro territórios</Tag></Reveal>
          <h2 className="display mt-6 text-[14.5vw] md:text-[8.6vw]">
            Your ocean<br /><span className="text-sunburn">playground.</span>
          </h2>
        </div>
        <p className="max-w-[30ch] text-[17px] font-medium leading-snug text-salt/75 md:pb-3 md:text-right">
          Você não escolhe um barco. Você monta um dia. Explore os territórios e leve o que quiser para o configurador.
        </p>
      </div>

      <div
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:mt-14 lg:h-[78svh] lg:min-h-[560px] lg:snap-none lg:gap-2 lg:overflow-visible lg:px-2"
        role="list"
      >
        {TERRITORIES.map((t, i) => {
          const on = !desktop || active === i;
          return (
            <article
              key={t.id}
              role="listitem"
              onMouseEnter={() => desktop && setActive(i)}
              onFocus={() => setActive(i)}
              className={`group relative h-[70svh] min-h-[480px] w-[84vw] shrink-0 snap-center overflow-hidden rounded-[28px] transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] lg:h-auto lg:min-h-0 lg:w-0 lg:shrink ${t.bg} ${t.ink}`}
              style={desktop ? { flexGrow: on ? 5.2 : 1, flexBasis: 0 } : undefined}
            >
              <button
                type="button"
                className="absolute inset-0 z-10 hidden lg:block"
                aria-label={`${t.name}: ${t.line}`}
                aria-expanded={on}
                onClick={() => setActive(i)}
                tabIndex={on ? -1 : 0}
              />
              {/* mídia: metade de cima no mobile, janela à direita no desktop */}
              <div className={`absolute inset-x-3 top-3 h-[46%] overflow-hidden rounded-[20px] transition-opacity duration-500 lg:inset-y-3 lg:left-auto lg:right-3 lg:h-auto lg:w-[58%] ${on ? "opacity-100" : "lg:opacity-0"}`}>
                <LoopVideo id={t.clip} active={on} />
              </div>

              {/* nome em pé quando fechado */}
              <p className={`display absolute bottom-6 left-1/2 hidden origin-bottom-left -rotate-90 whitespace-nowrap text-[5.2vw] transition-opacity duration-300 lg:block ${on ? "opacity-0" : "opacity-100"}`}>
                {t.name}
              </p>
              <p className={`label absolute left-5 top-5 hidden lg:block ${on ? "opacity-0" : "opacity-100"}`}>0{i + 1}</p>

              <div className={`absolute inset-x-5 bottom-5 z-20 flex flex-col gap-4 transition-opacity duration-500 lg:inset-y-6 lg:left-6 lg:right-auto lg:w-[36%] lg:justify-between ${on ? "opacity-100 delay-200" : "lg:pointer-events-none lg:opacity-0"}`}>
                <p className="label hidden lg:block">0{i + 1} / 04</p>
                <div>
                  <h3 className="display text-[15vw] lg:text-[5.6vw]">{t.name}</h3>
                  <p className="label mt-3 opacity-80">{t.line}</p>
                  <p className="mt-4 max-w-[24ch] text-[19px] font-semibold leading-tight lg:text-[22px]">{t.text}</p>
                  <button
                    type="button"
                    onClick={() => add(t)}
                    tabIndex={on ? 0 : -1}
                    className="mt-5 inline-flex h-12 items-center gap-3 rounded-full bg-midnight pl-2 pr-5 text-[12px] font-extrabold uppercase tracking-[0.06em] text-salt transition-colors hover:bg-salt hover:text-midnight"
                  >
                    <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-current"><span className="text-[18px] leading-none text-sunburn">+</span></span>
                    {t.add}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="label px-4 pb-6 text-salt/50 lg:hidden">Deslize para os lados →</p>
    </section>
  );
}
