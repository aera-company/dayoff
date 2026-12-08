"use client";

import { DROP, PRODUCTS, type Product } from "@/config/supply";
import { brl } from "@/lib/quote";
import { useDayoff } from "@/lib/store";
import { Reveal, Tag, img } from "./ui";

const TILE = {
  sunburn: { bg: "#FF4D00", ink: "#F5F2E9" },
  ocean: { bg: "#003BFF", ink: "#F5F2E9" },
  acid: { bg: "#DFFF36", ink: "#111111" },
  midnight: { bg: "#111111", ink: "#F5F2E9" },
} as const;

/* Peça com foto: a foto. Peça sem foto ainda: um cartaz tipográfico da
   coleção, identificado como "foto em produção" (nada de mockup inventado). */
export function ProductArt({ p, variant, small = false, eager = false }: { p: Product; variant?: string; small?: boolean; eager?: boolean }) {
  // kit: composição dos packshots das peças, sem foto inventada
  if (p.gallery?.length)
    return (
      <div className="grid h-full w-full grid-cols-2 gap-[2px]" style={{ background: p.bg ?? "#f2ece5" }}>
        {p.gallery.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" loading="lazy" className="h-full w-full object-contain p-[8%]" style={{ background: p.bg ?? "#f2ece5" }} />
        ))}
      </div>
    );
  if (p.image && p.fit === "contain")
    return (
      <div className="h-full w-full" style={{ background: p.bg ?? "#f2ece5" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img(p.image)}
          srcSet={p.imageM ? `${p.imageM} 720w, ${img(p.image)} 1440w` : undefined}
          sizes={small ? "80px" : "(min-width: 768px) 33vw, 50vw"}
          alt={small ? "" : `${p.name}, ${p.kind}. Foto conceitual de estúdio`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={`h-full w-full object-contain ${small ? "p-[6%]" : "p-[7%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]"}`}
        />
      </div>
    );
  if (p.image)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img(p.image)} alt={small ? "" : p.name} loading="lazy" className="h-full w-full object-cover" />;
  const v = p.variants.find((x) => x.id === variant);
  const bg = v ? v.hex : TILE[p.tile].bg;
  const ink = v ? (["#F5F2E9", "#DFFF36"].includes(v.hex) ? "#111111" : "#F5F2E9") : TILE[p.tile].ink;
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[8%] transition-colors duration-500" style={{ background: bg, color: ink }}>
      {!small && <span className="label pl-[30%] text-right">{p.season ?? "Summer drop"}</span>}
      <span aria-hidden className="display absolute -right-[6%] top-1/2 -translate-y-1/2 text-[min(46cqw,220px)] opacity-[0.14]" style={{ fontSize: small ? 40 : undefined }}>{p.index}</span>
      <span className={`display relative ${small ? "text-[11px]" : "text-[clamp(22px,11cqw,56px)]"}`}>{p.name}</span>
      {!small && <span className="label opacity-70">Foto em produção</span>}
    </div>
  );
}

export function Supply({ id = "supply", season = DROP.season, name = DROP.name }: { id?: string; season?: string; name?: string } = {}) {
  const { openPanel, addToBag, notify, bagCount } = useDayoff();
  return (
    <section id={id} className="relative bg-salt px-4 pb-24 pt-24 md:px-8 md:pb-36 md:pt-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal><Tag className="text-sunburn">DAYOFF Supply</Tag></Reveal>
          <h2 className="display mt-6 text-[17vw] md:text-[10.4vw]">{season}<span className="text-sunburn">.</span></h2>
        </div>
        <div className="md:pb-4 md:text-right">
          <p className="display text-[9vw] text-ocean md:text-[3.2vw]">{name}</p>
          <p className="mt-3 max-w-[32ch] text-[16px] font-medium leading-snug text-midnight/70 md:ml-auto">
            O que sobra do dia quando o dia acaba. Nove peças para levar o mar para a segunda-feira.
          </p>
          <button type="button" onClick={() => openPanel("bag")} className="label mt-4 inline-flex h-11 items-center rounded-full border border-midnight/30 px-5 hover:bg-midnight hover:text-salt">Sacola ({bagCount})</button>
        </div>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:mt-16 md:grid-cols-3 md:gap-x-5 md:gap-y-16">
        {PRODUCTS.map((p, i) => (
          <li key={p.sku} className={i % 3 === 1 ? "md:mt-16" : ""}>
            <article className="group">
              <button type="button" onClick={() => openPanel({ product: p.sku })} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-midnight/10 text-left [container-type:inline-size]" aria-label={`${p.name}, ${brl(p.price)}. Ver detalhes`}>
                <ProductArt p={p} />
                {p.alt && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(p.alt)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100" />
                )}
                <span className="label absolute left-3 top-3 rounded-full bg-salt px-3 py-1.5 text-midnight">{p.index}</span>
              </button>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-extrabold leading-tight md:text-[19px]">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-midnight/60">{p.kind}</p>
                  <div className="mt-2 flex gap-1.5" aria-label={`Cores: ${p.variants.map((v) => v.name).join(", ")}`}>
                    {p.variants.map((v) => <span key={v.id} className="h-3.5 w-3.5 rounded-full border border-midnight/25" style={{ background: v.hex }} />)}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[15px] font-extrabold tabular-nums md:text-[17px]">{brl(p.price)}</span>
                  <button type="button" onClick={() => { addToBag(p.sku, p.variants[0].id); notify(`${p.name} na sacola`); }} aria-label={`Adicionar ${p.name} à sacola`}
                    className="grid h-11 w-11 place-items-center rounded-full bg-midnight text-xl leading-none text-salt transition-colors hover:bg-sunburn">+</button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <p className="label mt-12 text-midnight/50">Coleção conceitual · preços demonstrativos · sem checkout nesta fase</p>
    </section>
  );
}
