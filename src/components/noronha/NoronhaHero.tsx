"use client";

import { useEffect, useRef } from "react";
import { scrollToId } from "@/lib/store";
import { Cta } from "../dayoff/ui";
import { Pic } from "./media";

/* HERO · A página mergulha.
   Em cima, o Morro do Pico na primeira luz. Ao rolar, a linha d'água sobe
   pela tela e revela o fundo do mar (apneia), e a assinatura troca de
   GO WILD. FEEL FREE. para JUST ADD WATER. Sem scrolljacking: o scroll
   normal dirige uma variável CSS (--w, de 0 a 1). Em movimento reduzido,
   a hero fica parada na primeira imagem. */
export function NoronhaHero() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const span = el.offsetHeight - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / span)) : 0;
      const w = Math.min(1, Math.max(0, (p - 0.12) / 0.7));
      el.style.setProperty("--w", (w * w * (3 - 2 * w)).toFixed(4));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="top" ref={root} className="nr-hero relative bg-midnight text-salt" aria-label="DAYOFF Noronha Edition">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* acima d'água */}
        <div className="absolute inset-0">
          <Pic id="n01" alt="Morro do Pico visto do mar na primeira luz do dia" eager className="nr-above object-[70%_50%]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-midnight/50 via-transparent to-midnight/60" />
        </div>
        {/* abaixo d'água: sobe com a linha d'água */}
        <div className="nr-water absolute inset-0">
          <Pic id="n09" alt="Mergulhadora em apneia sob os feixes de sol, uma tartaruga ao longe" className="object-[35%_40%]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/70 via-transparent to-midnight/30" />
        </div>
        <div aria-hidden className="nr-waterline pointer-events-none absolute inset-x-0 h-px bg-acid/80" />

        {/* textos */}
        <div className="relative z-10 flex h-full flex-col justify-between px-4 pb-8 pt-24 md:px-8 md:pb-10 md:pt-28">
          <div className="flex items-start justify-between gap-6">
            <p className="label">
              <span className="block text-acid">Noronha Edition</span>
              <span className="mt-1 block text-salt/75">Ocean Playground</span>
            </p>
            <p className="label text-right text-salt/75">03°51′S · 32°25′W<br />Fernando de Noronha, PE</p>
          </div>

          <div>
            <div className="relative">
              <h1 className="nr-line-a display text-[19vw] text-acid md:text-[12.6vw]">
                Go wild.<br />Feel free.
              </h1>
              <p aria-hidden className="nr-line-b display absolute inset-x-0 bottom-0 text-[19vw] text-salt md:text-[12.6vw]">
                Just add<br />water.
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[34ch] text-[17px] font-medium leading-snug text-salt/85 md:text-[19px]">
                Sete jeitos de viver a ilha. Nenhum deles é ficar parado.
              </p>
              <div className="flex flex-wrap gap-3">
                <Cta tone="acid" onClick={() => scrollToId("builder")}>Montar minha jornada</Cta>
                <Cta tone="ghost" onClick={() => scrollToId("experiences")}>Ver as experiências</Cta>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
