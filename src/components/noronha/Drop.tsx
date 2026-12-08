"use client";

import { useMemo, useState } from "react";
import { ISLAND_CATEGORIES, ISLAND_DROP, ISLAND_PRODUCTS } from "@/config/noronha/supply";
import type { Product } from "@/config/supply";
import { brl } from "@/lib/quote";
import { useDayoff } from "@/lib/store";
import { ProductArt } from "../dayoff/Supply";
import { Reveal, Tag } from "../dayoff/ui";

/* SECTION · DAYOFF SUPPLY · ISLAND DROP
   Vitrine de outdoor fashion: abertura com três peças em escala grande
   sobre blocos de cor, filtros (Vestir, Água, Levar) e grade editorial de
   packshots de estúdio sem corte. Uma cor por peça, a da foto. Toque na
   peça abre o detalhe; o + leva direto para a sacola, que é a mesma do
   site e entra na estimativa da jornada. Sem checkout. */

const FEATURED = ["ocean-skin", "explorer-cap", "island-towel"];
const FIELD: Record<string, string> = { "ocean-skin": "#003BFF", "explorer-cap": "#111111", "island-towel": "#DFFF36" };

function Card({ p, onOpen, onAdd }: { p: Product; onOpen: () => void; onAdd: () => void }) {
  return (
    <article className="group">
      <button type="button" onClick={onOpen} aria-label={`${p.name}, ${brl(p.price)}. Ver detalhes`}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-[4px] text-left">
        <ProductArt p={p} />
        <span className="label absolute left-3 top-3 text-midnight/70">{p.index}</span>
        <span className="label absolute bottom-3 left-3 translate-y-1 rounded-full bg-midnight px-3 py-1.5 text-salt opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:opacity-100">Ver peça</span>
      </button>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[16px] font-extrabold leading-tight tracking-tight md:text-[19px]">{p.name}</h3>
          <p className="mt-1 text-[13px] leading-snug text-midnight/60">{p.kind}</p>
          <p className="label mt-2 flex items-center gap-2 text-midnight/55">
            <span className="flex -space-x-1">{p.variants.map((v) => <span key={v.id} className="h-3.5 w-3.5 rounded-full border border-midnight/25" style={{ background: v.hex }} />)}</span>
            <span className="hidden md:inline">{p.colorway}</span>
            <span className="md:hidden">{p.variants[0].name}</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-[15px] font-extrabold tabular-nums md:text-[17px]">{brl(p.price)}</span>
          <button type="button" onClick={onAdd} aria-label={`Adicionar ${p.name} à sacola`}
            className="grid h-11 w-11 place-items-center rounded-full bg-midnight text-xl leading-none text-salt transition-colors hover:bg-ocean">+</button>
        </div>
      </div>
    </article>
  );
}

export function Drop({ id = "supply" }: { id?: string } = {}) {
  const { openPanel, bagCount, addToBag, notify } = useDayoff();
  const [cat, setCat] = useState<(typeof ISLAND_CATEGORIES)[number]["id"]>("all");
  const list = useMemo(() => ISLAND_PRODUCTS.filter((p) => cat === "all" || p.category === cat), [cat]);
  const add = (p: Product) => { addToBag(p.sku, p.variants[0].id); notify(`${p.name} na sacola`); };
  const featured = FEATURED.map((s) => ISLAND_PRODUCTS.find((p) => p.sku === s)!);

  return (
    <section id={id} className="relative bg-salt px-4 pb-24 pt-24 text-midnight md:px-8 md:pb-36 md:pt-36" aria-label="DAYOFF Supply, Island Drop">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal><Tag className="text-ocean">DAYOFF Supply · Noronha Edition</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[10.4vw]">{ISLAND_DROP.season}<span className="text-ocean">.</span></h2>
        </div>
        <div className="md:pb-4 md:text-right">
          <p className="display text-[8vw] text-ocean md:text-[2.9vw]">{ISLAND_DROP.name}</p>
          <p className="mt-3 max-w-[34ch] text-[16px] font-medium leading-snug text-midnight/70 md:ml-auto">Nove peças para a trilha, a água e a mesa. Acid Sun, Ocean Blue e Midnight sobre o sal da ilha.</p>
          <button type="button" onClick={() => openPanel("bag")} className="label mt-4 inline-flex h-11 items-center rounded-full border border-midnight/30 px-5 hover:bg-midnight hover:text-salt">Sacola ({bagCount})</button>
        </div>
      </div>

      {/* abertura: três peças em escala, cada uma no seu bloco de cor */}
      <div className="mt-10 grid grid-cols-2 gap-3 md:mt-16 md:grid-cols-3 md:gap-5">
        {featured.map((p, i) => (
          <button key={p.sku} type="button" onClick={() => openPanel({ product: p.sku })} aria-label={`${p.name}. Ver detalhes`}
            className={`group relative overflow-hidden rounded-[4px] text-left ${i === 0 ? "col-span-2 aspect-[4/3] md:col-span-1 md:aspect-[4/5]" : "aspect-[4/5]"}`}
            style={{ background: FIELD[p.sku] }}>
            <div className="absolute inset-x-[7%] bottom-[17%] top-[7%] overflow-hidden rounded-[3px] shadow-[0_30px_60px_rgba(0,0,0,.18)] md:bottom-[13%]">
              <ProductArt p={p} eager={i === 0} />
            </div>
            <span className={`display absolute bottom-[4%] left-[7%] right-[7%] md:bottom-[3.2%] leading-none md:text-[2.3vw] ${i === 0 ? "text-[7vw]" : "text-[4.6vw]"} ${FIELD[p.sku] === "#DFFF36" ? "text-midnight" : "text-salt"}`}>{p.name}</span>
            <span className={`label absolute right-[7%] top-[2.2%] ${FIELD[p.sku] === "#DFFF36" ? "text-midnight" : "text-salt"}`}>{p.index}</span>
          </button>
        ))}
      </div>

      {/* filtros */}
      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-midnight/15 pt-6 md:mt-20">
        <div role="group" aria-label="Filtrar a coleção" className="flex flex-wrap gap-2">
          {ISLAND_CATEGORIES.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}
              className={`label h-11 rounded-full border px-5 transition-colors ${cat === c.id ? "border-midnight bg-midnight text-salt" : "border-midnight/25 hover:border-midnight"}`}>
              {c.name}
            </button>
          ))}
        </div>
        <p className="label text-midnight/55" aria-live="polite">{list.length} {list.length === 1 ? "peça" : "peças"}</p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 md:gap-y-14">
        {list.map((p) => (
          <li key={p.sku}>
            <Card p={p} onOpen={() => openPanel({ product: p.sku })} onAdd={() => add(p)} />
          </li>
        ))}
      </ul>

      <p className="label mt-12 max-w-[90ch] leading-relaxed text-midnight/50">
        Coleção conceitual · fotos de estúdio geradas com IA, não são produto fabricado · logotipo provisório · preços demonstrativos · sem checkout nesta fase
      </p>
    </section>
  );
}
