"use client";

import { ISLAND_DROP, ISLAND_PRODUCTS } from "@/config/noronha/supply";
import { brl } from "@/lib/quote";
import { useDayoff } from "@/lib/store";
import { ProductArt } from "../dayoff/Supply";
import { Reveal, Tag, img } from "../dayoff/ui";
import { Pic } from "./media";

/* SECTION · DAYOFF SUPPLY · ISLAND DROP · capítulo Salt, e-commerce editorial.
   Nove peças. Sem foto de produto ainda: cartaz tipográfico identificado, com
   a foto de campanha em que a peça aparece no hover. Sacola demonstrativa. */
export function Drop({ id = "supply" }: { id?: string } = {}) {
  const { openPanel, bagCount } = useDayoff();
  return (
    <section id={id} className="relative bg-salt px-4 pb-24 pt-24 text-midnight md:px-8 md:pb-36 md:pt-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal><Tag className="text-ocean">DAYOFF Supply</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[10.4vw]">{ISLAND_DROP.season}<span className="text-ocean">.</span></h2>
        </div>
        <div className="md:pb-4 md:text-right">
          <p className="display text-[8vw] text-ocean md:text-[2.9vw]">{ISLAND_DROP.name}</p>
          <p className="mt-3 max-w-[34ch] text-[16px] font-medium leading-snug text-midnight/70 md:ml-auto">Nove peças para a trilha, a água e a mesa. Feitas para voltar da ilha com sal.</p>
          <button type="button" onClick={() => openPanel("bag")} className="label mt-4 inline-flex h-11 items-center rounded-full border border-midnight/30 px-5 hover:bg-midnight hover:text-salt">Sacola ({bagCount})</button>
        </div>
      </div>

      {/* editorial: a coleção em uso */}
      <div className="mt-10 grid grid-cols-12 gap-3 md:mt-16 md:gap-5">
        <div className="col-span-12 aspect-[3/2] overflow-hidden rounded-[4px] md:col-span-8 md:aspect-[16/9]">
          <Pic id="n18" alt="As peças da Island Drop dispostas sobre a rocha vulcânica" sizes="(min-width:768px) 62vw, 100vw" />
        </div>
        <div className="col-span-7 aspect-[3/4] overflow-hidden rounded-[4px] md:col-span-4 md:aspect-auto">
          <Pic id="n17" alt="Viajante de boné e camiseta da coleção, na trilha" sizes="(min-width:768px) 30vw, 60vw" />
        </div>
        <p className="label col-span-5 self-end text-midnight/55 md:hidden">Island Drop em uso, na ilha</p>
      </div>

      <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-10 md:mt-24 md:grid-cols-3 md:gap-x-5 md:gap-y-16">
        {ISLAND_PRODUCTS.map((p, i) => (
          <li key={p.sku} className={i % 3 === 1 ? "md:mt-16" : ""}>
            <article className="group">
              <button type="button" onClick={() => openPanel({ product: p.sku })} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-midnight/10 text-left [container-type:inline-size]" aria-label={`${p.name}, ${brl(p.price)}. Ver detalhes e tamanhos`}>
                <ProductArt p={p} />
                {p.alt && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(p.alt)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100" />
                )}
                <span className="label absolute left-3 top-3 rounded-full bg-salt px-3 py-1.5 text-midnight">{p.index}</span>
                {p.alt && <span className="label absolute bottom-3 left-3 rounded-full bg-midnight px-3 py-1.5 text-salt opacity-0 transition-opacity group-hover:opacity-100">Em uso</span>}
              </button>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-extrabold leading-tight md:text-[19px]">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-midnight/60">{p.kind}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={`Cores: ${p.variants.map((v) => v.name).join(", ")}`}>
                    {p.variants.map((v) => <span key={v.id} className="h-3.5 w-3.5 rounded-full border border-midnight/25" style={{ background: v.hex }} />)}
                    {p.sizes && <span className="label ml-2 text-midnight/50">{p.sizes.join(" ")}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[15px] font-extrabold tabular-nums md:text-[17px]">{brl(p.price)}</span>
                  <button type="button" onClick={() => openPanel({ product: p.sku })} aria-label={`Escolher ${p.name}`}
                    className="grid h-11 w-11 place-items-center rounded-full bg-midnight text-xl leading-none text-salt transition-colors hover:bg-ocean">+</button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <p className="label mt-12 text-midnight/50">Coleção conceitual · fotos de produto em produção · preços demonstrativos · sem checkout nesta fase</p>
    </section>
  );
}
