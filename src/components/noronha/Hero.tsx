"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { scrollToId } from "@/lib/store";
import { Cta, Switch } from "../dayoff/ui";
import { nclip, nposter } from "./media";

/* SECTION 01 · THE ISLAND ESCAPE
   Montagem exclusiva de 11 s (desktop 16:9 e mobile 9:16 recomposta), muda e
   em loop. O switch OFF é o controle proprietário da hero: ligado, a linha
   d'água sobe e a ilha passa a ser vista de baixo ("Just add water"). Não é
   intro: o conteúdo e a navegação estão sempre disponíveis. */
export function NoronhaHero() {
  const above = useRef<HTMLVideoElement | null>(null);
  const below = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();
  const [water, setWater] = useState(false);

  useEffect(() => {
    const el = above.current;
    if (!el || reduced) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    el.src = `/media/noronha/hero/hero_${mobile ? "mobile" : "desktop"}.mp4`;
    el.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()));
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    const el = below.current;
    if (!el || reduced) return;
    if (water) {
      if (!el.getAttribute("src")) el.src = nclip("deep-blue");
      el.play().catch(() => {});
    } else el.pause();
  }, [water, reduced]);

  return (
    <section id="top" className="on-dark relative h-[100svh] min-h-[620px] overflow-hidden bg-midnight text-salt" aria-label="DAYOFF Noronha Edition">
      <picture>
        <source media="(max-width: 767px)" srcSet="/media/noronha/hero/hero_mobile_poster.jpg" />
        <img src="/media/noronha/hero/hero_desktop_poster.jpg" alt="Fernando de Noronha vista do alto, com o Morro do Pico" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <video ref={above} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />

      {/* abaixo da linha d'água */}
      <div className="nr-water absolute inset-0" data-on={water}>
        <video ref={below} muted loop playsInline preload="none" poster={nposter("deep-blue")} aria-hidden tabIndex={-1} className="h-full w-full object-cover" />
      </div>
      <div aria-hidden className="nr-waterline absolute inset-x-0 h-[3px] bg-acid" data-on={water} />

      <div className="absolute inset-0 bg-gradient-to-b from-midnight/45 via-transparent to-midnight/80" />

      <div className="relative flex h-full flex-col justify-end px-4 pb-6 pt-24 md:px-8 md:pb-9">
        {/* o switch: canto direito, no meio da altura, como um instrumento */}
        <div className="absolute right-4 top-[22svh] flex flex-col items-end gap-3 md:right-8 md:top-1/2 md:-translate-y-1/2">
          <span className="rounded-full bg-midnight/35 ring-1 ring-salt/70 backdrop-blur-sm"><Switch on={water} onChange={setWater} label="Just add water: ver a ilha por baixo d'água" size="lg" tone="acid" /></span>
          <p className="label text-right" aria-hidden>
            {water ? "Abaixo da superfície" : "Just add water"}
          </p>
        </div>

        <p className="label mb-4 flex items-center gap-3 md:mb-6">
          <span className="h-[10px] w-[20px] rounded-full bg-acid" aria-hidden />
          DAYOFF · Premium island adventure · 03°51′S 32°25′W
        </p>

        <h1 className="display text-[15.6vw] leading-[0.82] md:text-[13.2vw]">
          Noronha
          <span className="block md:flex md:items-end md:justify-between md:gap-8">
            <span>Edition<span className="text-acid">.</span></span>
            <span className="mt-4 block whitespace-nowrap text-[9.4vw] leading-[0.86] text-acid md:mb-[0.5vw] md:mt-0 md:text-right md:text-[4.3vw]">
              Go wild.<br />Feel <br className="hidden md:block" />free.
            </span>
          </span>
        </h1>

        <div className="mt-6 flex flex-col gap-5 border-t border-salt/30 pt-5 md:mt-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[26ch] text-[19px] font-semibold leading-tight md:text-[22px]">Uma outra maneira de viver Noronha.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Cta tone="acid" onClick={() => scrollToId("builder")}>Monte sua experiência</Cta>
            <Cta tone="ghost" onClick={() => scrollToId("film")}>Assista ao filme</Cta>
          </div>
        </div>
      </div>
    </section>
  );
}
