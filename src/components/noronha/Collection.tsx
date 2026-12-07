"use client";

import { useEffect, useRef, useState } from "react";
import { actById } from "@/config/noronha/activities";
import { EXPERIENCES, type Experience } from "@/config/noronha/experiences";
import { useIsland } from "@/lib/island-store";
import { scrollToId, useDayoff } from "@/lib/store";
import { Tag } from "../dayoff/ui";
import { Clip } from "./media";

/* SECTION 03 · THE ISLAND COLLECTION
   Navegação proprietária: no desktop a mídia fica presa à esquerda e troca
   de dentro de uma pílula (a forma do switch) enquanto os capítulos rolam à
   direita; o fundo do capítulo muda de cor com a experiência. Índice numerado
   clicável. No mobile, cada capítulo é uma tela com vídeo em pé de página.
   Rolagem nativa, sem scrolljacking. */

function AddButton({ e, dark }: { e: Experience; dark: boolean }) {
  const { has, toggle } = useIsland();
  const { notify } = useDayoff();
  const on = has(e.add);
  const a = actById(e.add)!;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        aria-pressed={on}
        onClick={() => { toggle(e.add); notify(on ? `${a.name} saiu da jornada` : `${a.name} entrou na jornada`); }}
        className={`group inline-flex h-12 items-center gap-3 rounded-full pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-300 ${
          on ? "bg-acid text-midnight ring-1 ring-midnight/20" : dark ? "bg-salt text-midnight hover:bg-acid" : "bg-midnight text-salt hover:bg-ocean"
        }`}
      >
        {on ? "Na minha jornada" : "Adicionar à minha jornada"}
        <span aria-hidden className={`relative h-8 w-[52px] rounded-full ${on ? "bg-midnight" : "bg-current/25"}`}>
          <span className={`absolute top-1 h-6 w-6 rounded-full transition-[left] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] ${on ? "left-[24px] bg-acid" : "left-1 bg-current"}`} />
        </span>
      </button>
      <button type="button" onClick={() => scrollToId("builder")} className="label underline underline-offset-4 opacity-70 hover:opacity-100">
        {on ? "Ver no builder" : `Entra como ${a.name.toLowerCase()}`}
      </button>
    </div>
  );
}

function Chapter({ e, active, setRef }: { e: Experience; active: boolean; setRef: (el: HTMLElement | null) => void }) {
  const dark = e.tone === "midnight" || e.tone === "ocean";
  return (
    <article
      ref={setRef}
      id={`exp-${e.id}`}
      data-exp={e.id}
      data-tone={e.tone}
      aria-labelledby={`h-${e.id}`}
      className="nr-chapter relative px-4 py-16 md:flex md:min-h-[92svh] md:flex-col md:justify-center md:px-[5vw] md:py-24"
    >
      {/* mobile: a mídia do capítulo */}
      <div className="mb-8 aspect-[4/5] overflow-hidden rounded-[4px] bg-midnight md:hidden">
        <Clip id={e.clip} label={e.alt} />
      </div>

      <p className="label flex items-center gap-3">
        <span className="text-[13px] font-bold tabular-nums">{e.index}</span>
        <span aria-hidden className="h-px w-10 bg-current/40" />
        <span className="opacity-70">de 07</span>
      </p>
      <h3 id={`h-${e.id}`} className="display mt-5 text-[17vw] md:text-[7.4vw]">{e.name}<span className={e.tone === "acid" ? "text-ocean" : "text-acid"}>.</span></h3>
      <p className="label mt-4 opacity-70">{e.kinds}</p>

      <p className="mt-8 max-w-[18ch] text-[30px] font-extrabold leading-[1.02] tracking-tight md:text-[2.7vw]">{e.line}</p>
      <p className="mt-5 max-w-[38ch] text-[16px] font-medium leading-snug opacity-80 md:text-[17px]">{e.text}</p>

      <div className="mt-8 flex items-end gap-5">
        <div className="hidden h-[150px] w-[220px] shrink-0 overflow-hidden rounded-[4px] bg-midnight md:block">
          <Clip id={e.clip2} active={active} />
        </div>
        <p className="label max-w-[34ch] border-l border-current/40 pl-4 leading-relaxed opacity-75">{e.note}</p>
      </div>

      <div className="mt-9"><AddButton e={e} dark={dark} /></div>
    </article>
  );
}

export function Collection() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const e = EXPERIENCES[active];

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries)
          if (en.isIntersecting) setActive(EXPERIENCES.findIndex((x) => x.id === (en.target as HTMLElement).dataset.exp));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="collection" aria-label="The Island Collection" className="relative">
      <header className="bg-midnight px-4 pb-10 pt-24 text-salt md:px-8 md:pb-14 md:pt-36">
        <Tag className="text-acid">The Island Collection</Tag>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-[15vw] md:text-[9vw]">Seven ways<br />to go wild<span className="text-acid">.</span></h2>
          <p className="max-w-[34ch] text-[17px] font-medium leading-snug text-salt/75 md:pb-3 md:text-right">
            Sete experiências, uma coleção. Escolha as que são a sua cara: cada uma entra na sua jornada com um toque.
          </p>
        </div>
      </header>

      <div data-tone={e.tone} className="nr-tone md:grid md:grid-cols-2">
        {/* desktop: mídia presa */}
        <div className="sticky top-0 hidden h-[100svh] p-5 md:block">
          <div className="relative h-full overflow-hidden rounded-[6px] bg-midnight">
            <div key={e.id} className="nr-pill-in absolute inset-0">
              <Clip id={e.clip} label={e.alt} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/70 via-transparent to-midnight/25" />
            <p className="display pointer-events-none absolute right-6 top-[72px] text-[9vw] leading-none text-salt/95">{e.index}</p>
            <nav aria-label="Experiências da coleção" className="absolute inset-x-6 bottom-6">
              <ol className="flex items-end gap-1.5">
                {EXPERIENCES.map((x, i) => (
                  <li key={x.id} className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => scrollToId(`exp-${x.id}`)}
                      aria-current={i === active ? "true" : undefined}
                      aria-label={`${x.index} ${x.name}`}
                      className={`group block w-full border-t-2 pt-2 text-left transition-colors ${i === active ? "border-acid text-acid" : "border-salt/35 text-salt/70 hover:border-salt hover:text-salt"}`}
                    >
                      <span className="label block">{x.index}</span>
                      <span className={`label mt-1 block truncate ${i === active ? "" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>{x.name}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>

        <div>
          {EXPERIENCES.map((x, i) => (
            <Chapter key={x.id} e={x} active={i === active} setRef={(el) => { refs.current[i] = el; }} />
          ))}
        </div>
      </div>
    </section>
  );
}
