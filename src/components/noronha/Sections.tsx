"use client";

import Link from "next/link";
import { EXPERIENCES } from "@/config/noronha/experiences";
import { ISLAND_DROP, ISLAND_PRODUCTS } from "@/config/noronha/supply";
import { useIsland } from "@/lib/island-store";
import { brl } from "@/lib/quote";
import { scrollToId, useDayoff } from "@/lib/store";
import { Cta, Parallax, Reveal, Tag } from "../dayoff/ui";
import { ProductArt } from "../dayoff/Supply";
import { Pic } from "./media";

/* ---------- CAMPANHA ---------- */
const MANIFESTO = [
  "Uma ilha de pedra vulcânica no meio do Atlântico.",
  "Água que deixa ver o fundo a vinte metros.",
  "A gente veio aqui para usar o corpo.",
  "Remar antes do sol. Descer sem pressa. Subir até onde o mapa acaba.",
  "E chegar com fome na mesa.",
];

export function Campaign() {
  return (
    <section id="campaign" className="on-dark relative bg-midnight px-4 py-24 text-salt md:px-8 md:py-36">
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6 md:pt-10">
          <Reveal><Tag className="text-acid">Noronha Edition · a campanha</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[8.4vw]">The island<br /><span className="text-acid">plays.</span></h2>
          <div className="mt-10 grid max-w-[40ch] gap-3">
            {MANIFESTO.map((l, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className={`text-[20px] font-semibold leading-snug md:text-[23px] ${i === 2 ? "text-acid" : "text-salt/85"}`}>{l}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <Parallax speed={50}>
            <div className="aspect-[2/3] overflow-hidden rounded-[6px]">
              <Pic id="n05" alt="Mulher saindo da água e respirando, com o Morro Dois Irmãos ao fundo" sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </Parallax>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-6 gap-3 md:mt-28 md:grid-cols-12 md:gap-5">
        <div className="col-span-6 aspect-[3/2] overflow-hidden rounded-[6px] md:col-span-7">
          <Pic id="n04" alt="Dois casais amigos conversando sobre as pedras vulcânicas, Morro Dois Irmãos ao fundo" sizes="(min-width: 768px) 58vw, 100vw" />
        </div>
        <div className="col-span-3 aspect-[2/3] overflow-hidden rounded-[6px] md:col-span-3 md:mt-24">
          <Pic id="n02" alt="Baía do Sancho vista do alto do penhasco" sizes="(min-width: 768px) 25vw, 50vw" />
        </div>
        <div className="col-span-3 flex flex-col justify-between md:col-span-2">
          <div className="aspect-square overflow-hidden rounded-[6px]">
            <Pic id="n03" alt="Basalto vulcânico com espuma do mar" sizes="(min-width: 768px) 17vw, 50vw" />
          </div>
          <p className="label mt-4 text-salt/55">Pedra vulcânica · água transparente · gente de verdade</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- AS SETE EXPERIÊNCIAS ---------- */
const SPANS = [
  "md:col-span-7", "md:col-span-5 md:mt-28", "md:col-span-5", "md:col-span-7 md:mt-20",
  "md:col-span-6", "md:col-span-6 md:mt-24", "md:col-span-8 md:col-start-3",
];

export function IslandExperiences() {
  const { journey, toggle } = useIsland();
  return (
    <section id="experiences" className="relative bg-salt px-4 py-24 md:px-8 md:py-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal><Tag className="text-midnight">Island experiences</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[10vw]">Seven<br />ways in.</h2>
        </div>
        <p className="max-w-[32ch] text-[17px] font-medium leading-snug text-midnight/70 md:pb-4 md:text-right">
          Escolha por onde entrar. Monte o resto depois.
        </p>
      </div>

      <ul className="mt-12 grid gap-y-14 md:mt-20 md:grid-cols-12 md:gap-x-6 md:gap-y-20">
        {EXPERIENCES.map((e, i) => {
          const on = journey.picks[e.id] > 0;
          return (
            <li key={e.id} className={SPANS[i]}>
              <article className="group">
                <div className={`relative overflow-hidden rounded-[6px] ${i === 6 ? "aspect-[16/9]" : "aspect-[4/5] md:aspect-[5/4]"}`}>
                  <Pic id={e.image} alt={e.alt} sizes="(min-width: 768px) 55vw, 100vw" className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]" />
                  <div className="absolute bottom-3 right-3 hidden h-[34%] w-[26%] overflow-hidden rounded-[4px] border-2 border-salt opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:block">
                    <Pic id={e.detail} alt={e.detailAlt} sizes="15vw" />
                  </div>
                  <span className="label absolute left-3 top-3 rounded-full bg-salt px-3 py-1.5 text-midnight">{e.index}</span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="display text-[44px] md:text-[3.6vw]">{e.name}</h3>
                    <p className="mt-2 text-[15px] font-bold">{e.short}</p>
                    <p className="mt-1 max-w-[42ch] text-[15px] leading-snug text-midnight/65">{e.text}</p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(e.id)}
                    className={`label mt-2 h-11 shrink-0 rounded-full border px-4 transition-colors ${on ? "border-midnight bg-acid text-midnight" : "border-midnight/30 hover:bg-midnight hover:text-salt"}`}
                  >
                    {on ? "Na jornada" : "Incluir"}
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <p className="label mt-16 max-w-[70ch] text-midnight/50">
        Experiências conceituais. Operação, horários e regras dependem dos operadores credenciados e da administração do Parque Nacional Marinho.
      </p>
    </section>
  );
}

/* ---------- GASTRONOMIA ---------- */
export function IslandTable() {
  const { journey, toggle } = useIsland();
  const on = journey.picks["island-table"] > 0;
  return (
    <section id="table" className="on-dark relative overflow-hidden bg-midnight text-salt">
      <div className="relative h-[92svh] min-h-[560px]">
        <Parallax speed={60} className="absolute inset-[-8%_0]">
          <Pic id="n15" alt="Dois casais rindo à mesa com peixe na brasa, mandioca e limão, o mar ao fundo" sizes="100vw" />
        </Parallax>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-midnight/10" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-12 md:px-8 md:pb-16">
          <Tag className="text-acid">06 · Island Table</Tag>
          <h2 className="display mt-5 text-[16vw] md:text-[9vw]">Hungry is<br />the point.</h2>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[46ch] text-[17px] font-medium leading-snug text-salt/85">
              Depois do mar, a mesa. Peixe na brasa, mandioca, limão, conversa longa. A gastronomia da DAYOFF em Noronha nasce com parceiros da ilha.
            </p>
            <Cta tone={on ? "salt" : "acid"} onClick={() => (on ? scrollToId("builder") : toggle("island-table"))}>
              {on ? "Já está na jornada" : "Incluir Island Table"}
            </Cta>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- ISLAND SUPPLY ---------- */
export function IslandSupply() {
  const { openPanel, addToBag, notify, bagCount } = useDayoff();
  return (
    <section id="supply" className="relative bg-salt px-4 py-24 md:px-8 md:py-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal><Tag>DAYOFF Supply</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[10vw]">Island<br />drop<span className="text-ocean">.</span></h2>
        </div>
        <div className="md:pb-4 md:text-right">
          <p className="display text-[8vw] text-ocean md:text-[2.8vw]">{ISLAND_DROP.name}</p>
          <p className="mt-3 max-w-[34ch] text-[16px] font-medium leading-snug text-midnight/70 md:ml-auto">
            Feito para molhar, sujar de terra e ir jantar depois.
          </p>
          <button type="button" onClick={() => openPanel("bag")} className="label mt-4 inline-flex h-11 items-center rounded-full border border-midnight/30 px-5 hover:bg-midnight hover:text-salt">Sacola ({bagCount})</button>
        </div>
      </div>

      <div className="mt-12 grid gap-3 md:mt-16 md:grid-cols-12 md:gap-5">
        <div className="aspect-[2/3] overflow-hidden rounded-[6px] md:col-span-4">
          <Pic id="n17" alt="Homem de corta-vento verde-ácido e bolsa estanque preta sobre a pedra vulcânica" sizes="(min-width: 768px) 33vw, 100vw" />
        </div>
        <div className="aspect-[3/2] self-end overflow-hidden rounded-[6px] md:col-span-8">
          <Pic id="n18" alt="As peças da coleção sobre o basalto: camiseta, lycra, short, boné, máscara, garrafa, bolsa e estojo" sizes="(min-width: 768px) 66vw, 100vw" />
        </div>
      </div>

      <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5 md:gap-y-14">
        {ISLAND_PRODUCTS.map((p, i) => (
          <li key={p.sku} className={i % 4 === 1 || i % 4 === 3 ? "md:mt-12" : ""}>
            <article>
              <button type="button" onClick={() => openPanel({ product: p.sku })} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[6px] text-left [container-type:inline-size]" aria-label={`${p.name}, ${brl(p.price)}. Ver detalhes`}>
                <ProductArt p={p} />
              </button>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-extrabold leading-tight md:text-[18px]">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-midnight/60">{p.kind}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[15px] font-extrabold tabular-nums">{brl(p.price)}</span>
                  <button type="button" onClick={() => { addToBag(p.sku, p.variants[0].id); notify(`${p.name} na sacola`); }} aria-label={`Adicionar ${p.name} à sacola`}
                    className="grid h-11 w-11 place-items-center rounded-full bg-midnight text-xl leading-none text-salt transition-colors hover:bg-acid hover:text-midnight">+</button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <p className="label mt-12 text-midnight/50">Coleção conceitual · preços demonstrativos · fotos individuais em produção · sem checkout</p>
    </section>
  );
}

/* ---------- ENCERRAMENTO ---------- */
export function NoronhaClosing() {
  return (
    <section id="end" className="on-dark relative overflow-hidden bg-midnight text-salt">
      <div className="relative h-[100svh] min-h-[620px]">
        <Pic id="n16" alt="Dois casais olhando o pôr do sol ao lado do Morro Dois Irmãos" sizes="100vw" className="object-[80%_50%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-midnight/50 to-midnight/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span aria-hidden className="relative block h-[64px] w-[128px] rounded-full bg-acid md:h-[84px] md:w-[168px]">
            <span className="absolute right-[8px] top-[8px] h-[48px] w-[48px] rounded-full bg-midnight md:h-[68px] md:w-[68px]" />
          </span>
          <h2 className="display mt-8 text-[17vw] md:text-[9.6vw]">Just add<br /><span className="text-acid">water.</span></h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Cta tone="acid" onClick={() => scrollToId("builder")}>Montar minha jornada</Cta>
            <Link href="/" className="label inline-flex h-12 items-center rounded-full border border-salt/40 px-6 hover:bg-salt hover:text-midnight">Voltar para o Rio e Angra</Link>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 px-4 pb-6 md:flex-row md:items-end md:justify-between md:px-8">
          <p className="label text-salt/70">DAYOFF · Ocean Playground · Rio de Janeiro · Angra dos Reis · Fernando de Noronha</p>
          <p className="label text-salt/55">AERA / Concept Project. Marca, experiências e preços são conceituais.</p>
        </div>
      </div>
    </section>
  );
}
