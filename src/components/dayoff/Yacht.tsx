"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scrollToId } from "@/lib/store";
import { Cta, LoopVideo, Reveal, Tag, img } from "./ui";

const VIEWS = [
  { id: "exterior", name: "Exterior", image: "barco_perfil", title: "Branca. E pronta.", text: "Casco branco, linhas longas e o toldo laranja que se reconhece de longe." },
  { id: "fly", name: "Flybridge", image: "e3_pilotando", title: "O andar de cima.", text: "Comando, vento no rosto e a melhor vista do passeio, na sombra do toldo." },
  { id: "convivencia", name: "Convivência", image: "d3_fly", title: "Mesa para todo mundo.", text: "Onde a conversa começa de manhã e não termina até o barco atracar." },
  { id: "popa", name: "Plataforma de popa", image: "d1_chegada", title: "A porta do mar.", text: "Daqui se pula, se sobe, se senta com o pé na água. É o cômodo mais usado do dia." },
  { id: "aerea", name: "De cima", image: "cm01_aereo", title: "42 pés de dia livre.", text: "Proa para deitar, fly para ver, popa para mergulhar." },
] as const;

const KIT = [
  { image: "f_bandeira", name: "Bandeira", note: "Sunburn, com o switch" },
  { image: "f_toalha", name: "Toalha", note: "Salt, uma linha laranja" },
  { image: "cm04_kit", name: "Bolsa estanque", note: "A mala do dia" },
  { image: "f_garrafa", name: "Balde de gelo", note: "Aço, fruta e água" },
  { image: "cm02_roupao", name: "Roupão", note: "Felpa Salt, debrum laranja" },
  { image: "cm07_mesa", name: "Bandeja e copos", note: "Teca e vidro canelado" },
  { image: "cm06_pulseira", name: "Pulseira", note: "O cordão que desliza" },
];

export function Yacht() {
  const [v, setV] = useState(0);
  const view = VIEWS[v];
  return (
    <section id="yacht" className="relative bg-salt pt-24 md:pt-36">
      <div className="px-4 md:px-8">
        <Reveal><Tag className="text-sunburn">The yacht</Tag></Reveal>
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-[13vw] md:text-[8.6vw]">
            Intermarine<br />42 Fly<span className="text-sunburn">.</span>
          </h2>
          <dl className="label grid grid-cols-3 gap-x-8 gap-y-1 md:pb-4">
            <div><dt className="opacity-50">Modelo</dt><dd>42 Fly</dd></div>
            <div><dt className="opacity-50">Ano</dt><dd>2016</dd></div>
            <div><dt className="opacity-50">Tipo</dt><dd>Flybridge</dd></div>
          </dl>
        </div>
      </div>

      {/* visualizador: troca de vista como num configurador de carro */}
      <div className="relative mt-8 md:mt-12">
        <div className="relative mx-2 aspect-[4/5] overflow-hidden rounded-[28px] bg-midnight sm:aspect-[16/10] md:mx-4 md:aspect-[16/8.2]">
          <AnimatePresence initial={false}>
            <motion.img
              key={view.image}
              src={img(view.image)}
              alt={`Intermarine 42 Fly, ${view.name.toLowerCase()}`}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-midnight/10" />
          <div className="absolute inset-x-5 bottom-5 text-salt md:inset-x-9 md:bottom-9">
            <AnimatePresence mode="wait">
              <motion.div key={view.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <p className="label text-acid">0{v + 1} / 0{VIEWS.length} · {view.name}</p>
                <h3 className="display mt-3 text-[10vw] md:text-[4.4vw]">{view.title}</h3>
                <p className="mt-3 max-w-[38ch] text-[16px] font-medium leading-snug text-salt/85 md:text-[18px]">{view.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-2 md:px-4" role="tablist" aria-label="Vistas do barco">
          {VIEWS.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={i === v}
              onClick={() => setV(i)}
              className={`label h-12 shrink-0 rounded-full border px-5 transition-colors ${i === v ? "border-midnight bg-midnight text-salt" : "border-midnight/25 hover:border-midnight"}`}
            >
              {x.name}
            </button>
          ))}
          <span className="label grid h-12 shrink-0 place-items-center rounded-full border border-dashed border-midnight/25 px-5 text-midnight/45">
            Interiores · fotos em produção
          </span>
        </div>
      </div>

      <div className="mt-16 grid gap-8 px-4 md:mt-28 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Tag>DAYOFF Yacht Experience Kit</Tag>
          <h3 className="display mt-5 text-[11vw] md:text-[4.6vw]">Barco calmo.<br /><span className="text-sunburn">Uma peça sem medo.</span></h3>
        </div>
        <div className="md:col-span-5 md:col-start-8 md:pt-4">
          <p className="text-[18px] font-medium leading-snug md:text-[20px]">
            A lancha continua branca. Quem veste o dia é o kit: bandeiras, toalhas, almofadas, bandeja, balde de gelo. Tudo sobe a bordo de manhã e desce no fim do passeio.
          </p>
          <div className="mt-6">
            <Cta tone="midnight" onClick={() => scrollToId("build")}>Monte seu DAYOFF</Cta>
          </div>
        </div>
      </div>

      <div className="no-scrollbar mt-10 flex snap-x gap-3 overflow-x-auto px-4 pb-24 md:mt-14 md:px-8 md:pb-36">
        <div className="relative aspect-[4/5] w-[62vw] shrink-0 snap-start overflow-hidden rounded-[6px] bg-midnight md:w-[24vw]">
          <LoopVideo id="casco" />
        </div>
        {KIT.map((k, i) => (
          <figure key={k.image} className="w-[62vw] shrink-0 snap-start md:w-[24vw]">
            <div className="aspect-[4/5] overflow-hidden rounded-[6px] bg-midnight/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(k.image)} alt={k.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-bold">{k.name}</span>
              <span className="label text-midnight/55">{String(i + 1).padStart(2, "0")} · {k.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
