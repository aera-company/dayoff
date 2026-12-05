"use client";

import { scrollToId, useDayoff } from "@/lib/store";
import type { DestinationId } from "@/config/pricing";
import { Cta, LoopVideo, Reveal, Tag } from "./ui";

const CHAPTERS: { id: DestinationId; name: string; kicker: string; coords: string; text: string; clip: string; words: string[]; align: string; accent: string }[] = [
  { id: "rio", name: "Rio", kicker: "Rio de Janeiro", coords: "22°54′ S · 43°10′ W", text: "A cidade fica mais bonita vista de fora. Pão de Açúcar na proa, barulho nenhum.", clip: "rio", words: ["Energia urbana", "Paisagem icônica", "Lifestyle carioca"], align: "items-start text-left", accent: "text-sunburn" },
  { id: "angra", name: "Angra", kicker: "Angra dos Reis", coords: "23°00′ S · 44°19′ W", text: "Água verde, ilha atrás de ilha e o tempo andando em outra velocidade.", clip: "ilhas", words: ["Água cristalina", "Ilhas", "Exclusividade"], align: "items-end text-right", accent: "text-acid" },
];

export function Destinations() {
  const { patch, notify } = useDayoff();
  return (
    <section id="destinations" className="on-dark relative bg-midnight text-salt" aria-label="Dois destinos">
      <div className="px-4 py-20 md:px-8 md:py-28">
        <Reveal><Tag className="text-acid">Two destinations</Tag></Reveal>
        <h2 className="display mt-6 text-[13vw] md:text-[7.4vw]">Um mar na cidade.<br /><span className="text-sunburn">Outro no meio do mato.</span></h2>
      </div>
      {CHAPTERS.map((ch, i) => (
        <article key={ch.id} className={`${i === 0 ? "sticky top-0" : "relative"} h-[100svh] overflow-hidden ${i === 1 ? "rounded-t-[36px] shadow-[0_-30px_80px_rgba(0,0,0,.5)]" : ""}`}>
          <LoopVideo id={ch.clip} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/55 via-midnight/10 to-midnight/75" />
          <div className={`relative flex h-full flex-col justify-between px-4 pb-8 pt-20 md:px-8 md:pb-10 ${ch.align}`}>
            <p className="label flex items-center gap-4"><span>0{i + 1}</span><span>{ch.kicker}</span><span className="opacity-70">{ch.coords}</span></p>
            <div className={`flex flex-col ${ch.align}`}>
              <h3 className={`display text-[27vw] md:text-[16vw] ${ch.accent}`}>{ch.name}</h3>
              <p className="mt-2 max-w-[30ch] text-[19px] font-semibold leading-tight md:text-[26px]">{ch.text}</p>
              <ul className="label mt-5 flex flex-wrap gap-2">
                {ch.words.map((w) => <li key={w} className="rounded-full border border-salt/50 px-3 py-1.5">{w}</li>)}
              </ul>
              <div className="mt-6">
                <Cta tone="salt" onClick={() => { patch({ destination: ch.id }); notify(`${ch.kicker} no seu DAYOFF`); scrollToId("build"); }}>Começar por {ch.name}</Cta>
              </div>
            </div>
          </div>
        </article>
      ))}
      <p className="label bg-midnight px-4 py-5 text-salt/50 md:px-8">Roteiros, pontos de embarque e disponibilidade ainda não validados. Imagens conceituais.</p>
    </section>
  );
}

const MORE = [
  ["Jet ski avulso", "Uma hora de adrenalina, sem o barco."],
  ["Embarcações menores", "Para dois, para quatro, para decidir na véspera."],
  ["Sport boats", "Mais velocidade, menos cerimônia."],
  ["Passeios curtos", "O fim de tarde que cabe numa terça."],
  ["Outras experiências aquáticas", "Wake, mergulho guiado e o que o mar pedir."],
];

export function MoreWays() {
  return (
    <section id="more" className="bg-acid px-4 py-20 text-midnight md:px-8 md:py-28">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Tag>More ways to play</Tag>
          <h2 className="display mt-6 text-[13vw] md:text-[5.6vw]">More ways<br />to play.</h2>
          <p className="mt-5 max-w-[30ch] text-[16px] font-medium leading-snug text-midnight/75">O que pode vir depois. Ideias em estudo, ainda sem data, preço ou frota definidos.</p>
        </div>
        <ul className="md:col-span-7">
          {MORE.map(([name, line], i) => (
            <li key={name} className="group flex items-baseline justify-between gap-4 border-t border-midnight/25 py-5 last:border-b">
              <p className="text-[24px] font-extrabold leading-none tracking-tight md:text-[40px]">
                {name}
                <sup className="label ml-2 align-super text-ocean">[0{i + 1}]</sup>
              </p>
              <p className="hidden max-w-[26ch] text-right text-[14px] leading-snug text-midnight/70 md:block">{line}</p>
              <span className="label shrink-0 rounded-full border border-midnight/40 px-3 py-1.5">Conceito</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section id="final" className="on-dark relative bg-midnight text-salt">
      <div className="relative min-h-[100svh] overflow-hidden">
        <LoopVideo id="sol" className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/35 via-midnight/10 to-midnight/85" />
        <div className="relative flex min-h-[100svh] flex-col justify-end px-4 pb-10 pt-28 md:px-8 md:pb-14">
          <h2 className="display text-[12.6vw] md:text-[6.9vw]">
            Monday can wait.<br /><span className="text-sunburn">Take the day off.</span>
          </h2>
          <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="display flex items-center gap-4 text-[7vw] md:text-[2.6vw]">
              <span aria-hidden className="relative inline-block h-[1.05em] w-[2.1em] rounded-full bg-sunburn"><span className="absolute right-[0.12em] top-[0.12em] h-[0.81em] w-[0.81em] rounded-full bg-salt" /></span>
              Just add water.
            </p>
            <Cta onClick={() => scrollToId("build")}>Monte seu DAYOFF</Cta>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border-y border-salt/15 py-4" aria-hidden>
        <div className="marquee flex w-max gap-10 whitespace-nowrap">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="display flex items-center gap-10 text-[34px]">Just add water. <span className="h-4 w-8 rounded-full bg-sunburn" /></span>
          ))}
        </div>
      </div>

      <footer className="grid gap-8 px-4 py-10 md:grid-cols-12 md:px-8 md:py-14">
        <div className="md:col-span-6">
          <p className="wordmark text-[18vw] leading-none md:text-[9vw]">DAYOFF<span className="text-sunburn">.</span></p>
          <p className="label mt-3">Ocean Playground · Fashion. Freedom. Fun.</p>
        </div>
        <div className="label grid content-end gap-2 md:col-span-3">
          <span className="text-salt/50">Destinos</span>
          <span>Rio de Janeiro</span>
          <span>Angra dos Reis</span>
        </div>
        <div className="grid content-end gap-2 md:col-span-3">
          <span className="label text-salt/50">AERA / Concept Project</span>
          <p className="text-[13px] leading-snug text-salt/70">
            DAYOFF é uma marca conceitual criada pela AERA · Creative Intelligence. Não é uma operação comercial. Valores, capacidade e disponibilidade são demonstrativos. Imagens geradas com IA. Logotipo provisório.
          </p>
        </div>
      </footer>
    </section>
  );
}
