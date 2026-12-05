"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BOAT, DESTINATIONS, DJ, DRINKS, DURATIONS, FOOD, GUESTS, GUEST_KITS, OCCASIONS, SERVICES, TOYS, BASE_PRICE,
} from "@/config/pricing";
import { brl, formatDate } from "@/lib/quote";
import { scrollToId, useDayoff } from "@/lib/store";
import { Stepper, Switch, Tag, img, useMediaQuery } from "./ui";

/* BUILD YOUR DAYOFF
   Desktop: palco fixo à esquerda que responde a cada escolha, etapas
   rolando à direita, barra de resumo sempre presa embaixo.
   Mobile: uma etapa por tela, botão Próximo e a mesma barra de resumo. */

type Visual = { image: string; kicker: string; title: string; tone: string };

const STEPS = [
  { id: "destino", n: "01", name: "Destino" },
  { id: "dia", n: "02", name: "O dia" },
  { id: "playground", n: "03", name: "Ocean Playground" },
  { id: "food", n: "04", name: "Food experience" },
  { id: "drinks", n: "05", name: "Drinks & hospitality" },
  { id: "celebration", n: "06", name: "Celebration" },
  { id: "supply", n: "07", name: "DAYOFF Supply" },
] as const;
type StepId = (typeof STEPS)[number]["id"];

const tomorrow = () => {
  const d = new Date(Date.now() + 864e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function Choice({
  selected, onClick, title, line, price, image,
}: { selected: boolean; onClick: () => void; title: string; line?: string; price?: string; image?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`group flex w-full items-center gap-4 rounded-[20px] border p-2 pr-4 text-left transition-colors duration-300 ${selected ? "border-sunburn bg-sunburn text-salt" : "border-salt/18 hover:border-salt/60"}`}
    >
      {image && (
        <span className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[14px] bg-salt/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(image)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        </span>
      )}
      <span className={`min-w-0 flex-1 ${image ? "" : "py-2 pl-3"}`}>
        <span className="block text-[17px] font-extrabold leading-tight">{title}</span>
        {line && <span className={`mt-1 block text-[13px] leading-snug ${selected ? "text-salt/85" : "text-salt/55"}`}>{line}</span>}
        {price && <span className={`label mt-2 block sm:hidden ${selected ? "" : "text-acid"}`}>{price}</span>}
      </span>
      {price && <span className="label hidden shrink-0 text-right sm:block">{price}</span>}
    </button>
  );
}

function Row({ title, line, price, children }: { title: string; line?: string; price?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-salt/14 py-4">
      <div className="min-w-0">
        <p className="text-[17px] font-extrabold leading-tight">{title}</p>
        {line && <p className="mt-1 text-[13px] leading-snug text-salt/55">{line}</p>}
        {price && <p className="label mt-2 text-acid">{price}</p>}
      </div>
      {children}
    </div>
  );
}

export function Configurator() {
  const { config: c, patch, quote, openPanel } = useDayoff();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const [step, setStep] = useState<StepId>("destino");
  const [focus, setFocus] = useState<Visual | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const idx = STEPS.findIndex((s) => s.id === step);

  // desktop: a etapa ativa é a que está no meio da tela
  useEffect(() => {
    if (!desktop) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { setStep(e.target.getAttribute("data-step") as StepId); setFocus(null); } }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [desktop]);

  // o palco: a escolha mais recente manda; sem ela, a imagem da etapa
  const visual: Visual = useMemo(() => {
    if (focus) return focus;
    const dest = DESTINATIONS.find((d) => d.id === c.destination)!;
    switch (step) {
      case "destino": return { image: dest.image, kicker: "Destino", title: dest.name, tone: "#FF4D00" };
      case "dia": return { image: BOAT.image, kicker: "Embarcação", title: BOAT.name, tone: "#F5F2E9" };
      case "playground":
        if (c.seabob) return { image: c.seabob === 2 ? "f_seabobs" : "sb_laranja", kicker: "Ride", title: c.seabob === 2 ? "Os dois Seabobs" : "Seabob laranja", tone: "#003BFF" };
        if (c.jet) return { image: "e8_jet", kicker: "Ride", title: "Jet ski", tone: "#DFFF36" };
        if (c.pool) return { image: "cm05_piscina", kicker: "Float", title: "Floating Pool", tone: "#DFFF36" };
        return { image: "f_frontal", kicker: "Ocean Playground", title: "Escolha os brinquedos", tone: "#003BFF" };
      case "food": { const f = FOOD.find((x) => x.id === c.food)!; return { image: f.image, kicker: "Food experience", title: f.name, tone: "#FF4D00" }; }
      case "drinks": return { image: c.drinks === "none" ? "f_garrafa" : "f_brinde", kicker: "Drinks & hospitality", title: DRINKS.find((x) => x.id === c.drinks)!.name, tone: "#FF4D00" };
      case "celebration": { const o = OCCASIONS.find((x) => x.id === c.occasion)!; return { image: o.image, kicker: "Celebration", title: o.name, tone: "#FF4D00" }; }
      case "supply": return { image: "cm04_kit", kicker: "DAYOFF Supply", title: GUEST_KITS.find((k) => k.id === c.guestKit)!.name, tone: "#F5F2E9" };
    }
  }, [focus, step, c]);

  const chips = useMemo(() => quote.lines.slice(1).map((l) => (l.qty > 1 && l.detail !== "por pessoa" && l.detail !== "por convidado" ? `${l.qty} × ${l.label}` : l.label)), [quote]);

  const show = (v: Visual) => setFocus(v);
  const goto = (i: number) => {
    const s = STEPS[Math.max(0, Math.min(STEPS.length - 1, i))];
    setStep(s.id); setFocus(null);
    if (desktop) scrollToId(`step-${s.id}`, -120);
    else scrollToId("build-stage", -56);
  };

  const section = (id: StepId, title: string, hint: string, body: React.ReactNode) => {
    const s = STEPS.find((x) => x.id === id)!;
    if (!desktop && step !== id) return null;
    return (
      <section
        key={id}
        id={`step-${id}`}
        data-step={id}
        ref={(el) => { refs.current[id] = el; }}
        aria-label={s.name}
        className="scroll-mt-24 py-8 lg:min-h-[72svh] lg:py-[9svh]"
      >
        <p className="label flex items-center gap-3 text-salt/55"><span className="text-sunburn">{s.n}</span>{s.name}</p>
        <h3 className="display mt-4 text-[9.5vw] lg:text-[3.3vw]">{title}</h3>
        {hint && <p className="mt-3 max-w-[42ch] text-[15px] leading-snug text-salt/60">{hint}</p>}
        <div className="mt-6">{body}</div>
      </section>
    );
  };

  return (
    <section id="build" className="on-dark relative bg-midnight text-salt">
      <div className="px-4 pb-6 pt-24 md:px-8 md:pt-36">
        <Tag className="text-acid">Build your DAYOFF</Tag>
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display text-[14.5vw] md:text-[8.6vw]">Build<br />your <span className="text-sunburn">dayoff.</span></h2>
          <p className="max-w-[34ch] text-[16px] leading-snug text-salt/65 lg:pb-3 lg:text-right">
            Monte o dia do seu jeito e veja o valor mudar a cada escolha. <strong className="font-bold text-acid">Valores demonstrativos</strong>: este é um projeto conceitual, sem reserva nem disponibilidade real.
          </p>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10 lg:px-8">
        {/* PALCO */}
        <div id="build-stage" className="sticky top-0 z-10 bg-midnight px-2 pb-2 pt-14 lg:top-0 lg:h-[100svh] lg:px-0 lg:pb-[104px] lg:pt-20">
          <div className="relative h-[34svh] overflow-hidden rounded-[24px] bg-salt/5 lg:h-full lg:rounded-[32px]">
            <AnimatePresence initial={false}>
              <motion.img
                key={visual.image}
                src={img(visual.image)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-midnight/0 to-midnight/25" />
            <motion.span className="absolute left-0 top-0 h-full w-[6px]" animate={{ backgroundColor: visual.tone }} transition={{ duration: 0.5 }} />
            <div className="absolute left-5 top-4 flex items-center gap-2 lg:left-8 lg:top-7">
              <span className="label rounded-full bg-midnight/70 px-3 py-1.5 backdrop-blur-sm">{DESTINATIONS.find((d) => d.id === c.destination)!.name}</span>
              <span className="label hidden rounded-full bg-midnight/70 px-3 py-1.5 backdrop-blur-sm sm:inline">{formatDate(c.date)}</span>
            </div>
            <div className="absolute inset-x-5 bottom-4 lg:inset-x-8 lg:bottom-8">
              <AnimatePresence mode="wait">
                <motion.div key={visual.kicker + visual.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <p className="label" style={{ color: visual.tone }}>{visual.kicker}</p>
                  <p className="display mt-2 text-[8vw] lg:text-[3.6vw]">{visual.title}</p>
                </motion.div>
              </AnimatePresence>
              {chips.length > 0 && (
                <ul className="no-scrollbar mt-3 hidden gap-1.5 overflow-x-auto lg:flex" aria-label="Itens no seu DAYOFF">
                  <AnimatePresence>
                    {chips.map((ch) => (
                      <motion.li key={ch} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="label shrink-0 rounded-full bg-salt px-3 py-1.5 text-midnight">
                        {ch}
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </div>
          {/* progresso no mobile */}
          <div className="mt-2 flex gap-1 px-2 lg:hidden" aria-hidden>
            {STEPS.map((s, i) => <span key={s.id} className={`h-[3px] flex-1 rounded-full ${i <= idx ? "bg-sunburn" : "bg-salt/15"}`} />)}
          </div>
        </div>

        {/* ETAPAS */}
        <div className="px-4 pb-10 lg:px-0 lg:pb-[20svh]">
          {section("destino", "Para onde?", "Dois mares, dois humores. Roteiros e pontos de embarque são definidos com a equipe.", (
            <div role="radiogroup" aria-label="Destino" className="grid gap-2">
              {DESTINATIONS.map((d) => (
                <Choice key={d.id} selected={c.destination === d.id} image={d.image} title={d.name} line={d.line}
                  price={`a partir de ${brl(BASE_PRICE[d.id]["4h"])}`}
                  onClick={() => { patch({ destination: d.id }); show({ image: d.image, kicker: "Destino", title: d.name, tone: "#FF4D00" }); }} />
              ))}
            </div>
          ))}

          {section("dia", "Quando e com quem?", "", (
            <div>
              <div className="flex items-center gap-4 rounded-[20px] bg-salt p-2 pr-4 text-midnight">
                <span className="h-[68px] w-[104px] shrink-0 overflow-hidden rounded-[14px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(BOAT.image)} alt="" className="h-full w-full object-cover" />
                </span>
                <span className="flex-1">
                  <span className="label block text-midnight/55">Embarcação</span>
                  <span className="block text-[17px] font-extrabold">{BOAT.name}</span>
                </span>
                <span className="label rounded-full bg-midnight px-3 py-1.5 text-salt">Incluída</span>
              </div>

              <Row title="Data pretendida" line="Só para montar o orçamento. Não consultamos disponibilidade.">
                <input
                  type="date"
                  aria-label="Data pretendida"
                  min={tomorrow()}
                  value={c.date}
                  onChange={(e) => patch({ date: e.target.value })}
                  className="label h-12 rounded-full border border-salt/30 bg-transparent px-4 text-salt [color-scheme:dark]"
                />
              </Row>

              <div className="border-t border-salt/14 py-4">
                <p className="text-[17px] font-extrabold">Duração</p>
                <p className="mt-1 text-[13px] text-salt/55">Opções ilustrativas.</p>
                <div role="radiogroup" aria-label="Duração" className="mt-3 grid grid-cols-3 gap-2">
                  {DURATIONS.map((d) => (
                    <button key={d.id} type="button" role="radio" aria-checked={c.duration === d.id} onClick={() => patch({ duration: d.id })}
                      className={`rounded-[18px] border px-3 py-3 text-left transition-colors ${c.duration === d.id ? "border-sunburn bg-sunburn" : "border-salt/18 hover:border-salt/60"}`}>
                      <span className="display block text-[30px]">{d.hours} h</span>
                      <span className="mt-1 block text-[13px] font-bold">{d.name}</span>
                      <span className="label mt-2 block opacity-75">{brl(BASE_PRICE[c.destination][d.id])}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Row title="Convidados" line={`De ${GUESTS.min} a ${GUESTS.max}. Limite demonstrativo, sujeito à documentação do barco.`}>
                <Stepper value={c.guests} min={GUESTS.min} max={GUESTS.max} onChange={(v) => patch({ guests: v })} label="Convidados" />
              </Row>
            </div>
          ))}

          {section("playground", "O que vai para a água?", "Tudo opcional. Brinquedo motorizado sai com colete e instrução.", (
            <div>
              <Row title={TOYS.jet.name} line={TOYS.jet.note} price={`${brl(TOYS.jet.price)} ${TOYS.jet.unit}`}>
                <Stepper value={c.jet} min={0} max={TOYS.jet.max} label="Jet ski"
                  onChange={(v) => { patch({ jet: v }); show({ image: v ? "e8_jet" : "cm09_jet", kicker: "Ride", title: v === 2 ? "Dois jet skis" : v === 1 ? "Um jet ski" : "Sem jet ski", tone: "#DFFF36" }); }} />
              </Row>
              <Row title={TOYS.seabob.name} line={TOYS.seabob.note} price={`${brl(TOYS.seabob.price)} ${TOYS.seabob.unit}`}>
                <Stepper value={c.seabob} min={0} max={TOYS.seabob.max} label="Seabob"
                  onChange={(v) => { patch({ seabob: v }); show(v === 2 ? { image: "f_seabobs", kicker: "Ride", title: "Laranja e azul", tone: "#003BFF" } : v === 1 ? { image: "sb_laranja", kicker: "Ride", title: "Seabob laranja", tone: "#FF4D00" } : { image: "f_lateral", kicker: "Ride", title: "Sem Seabob", tone: "#003BFF" }); }} />
              </Row>
              {c.seabob > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-2">
                  {(["sb_laranja", "sb_azul"] as const).slice(0, c.seabob).map((s) => (
                    <div key={s} className="overflow-hidden rounded-[16px] bg-[#e9e9e7]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(s)} alt={s === "sb_laranja" ? "Seabob laranja DAYOFF" : "Seabob azul DAYOFF"} className="aspect-[16/9] w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <Row title={TOYS.pool.name} line={TOYS.pool.note} price={`${brl(TOYS.pool.price)} ${TOYS.pool.unit}`}>
                <Switch on={c.pool} label="Floating Pool" onChange={(v) => { patch({ pool: v }); show({ image: "cm05_piscina", kicker: "Float", title: "Floating Pool", tone: "#DFFF36" }); }} />
              </Row>
              <Row title={TOYS.inflatables.name} line={TOYS.inflatables.note} price={`${brl(TOYS.inflatables.price)} o ${TOYS.inflatables.unit}`}>
                <Switch on={c.inflatables} label="Infláveis" onChange={(v) => { patch({ inflatables: v }); show({ image: TOYS.inflatables.image, kicker: "Float", title: "Infláveis", tone: "#DFFF36" }); }} />
              </Row>
            </div>
          ))}

          {section("food", "Fome de quê?", `Valor por pessoa, calculado para ${c.guests} convidados.`, (
            <div role="radiogroup" aria-label="Gastronomia" className="grid gap-2">
              {FOOD.map((f) => (
                <Choice key={f.id} selected={c.food === f.id} image={f.image} title={f.name} line={f.line}
                  price={f.perGuest ? `${brl(f.perGuest)} / pessoa` : "incluso"}
                  onClick={() => { patch({ food: f.id }); show({ image: f.image, kicker: "Food experience", title: f.name, tone: "#FF4D00" }); }} />
              ))}
            </div>
          ))}

          {section("drinks", "E no copo?", "Bebida alcoólica só para maiores de 18 e nunca para quem pilota.", (
            <div>
              <div role="radiogroup" aria-label="Bebidas" className="grid gap-2 sm:grid-cols-2">
                {DRINKS.map((d) => (
                  <Choice key={d.id} selected={c.drinks === d.id} title={d.name} line={d.line || "Leve as suas."}
                    price={d.perGuest ? `${brl(d.perGuest)} / pessoa` : undefined}
                    onClick={() => { patch({ drinks: d.id }); show({ image: d.id === "none" ? "f_garrafa" : "f_brinde", kicker: "Drinks", title: d.name, tone: "#FF4D00" }); }} />
                ))}
              </div>
              <div className="mt-4">
                <Row title={SERVICES.hospitality.name} line={SERVICES.hospitality.line} price={brl(SERVICES.hospitality.price)}>
                  <Switch on={c.hospitality} label={SERVICES.hospitality.name} onChange={(v) => { patch({ hospitality: v }); show({ image: "f_servir", kicker: "Hospitality", title: "Do seu jeito", tone: "#F5F2E9" }); }} />
                </Row>
                <Row title={SERVICES.media.name} line={SERVICES.media.line} price={brl(SERVICES.media.price)}>
                  <Switch on={c.media} label={SERVICES.media.name} onChange={(v) => { patch({ media: v }); show({ image: "f_grito", kicker: "Serviço", title: "Foto e vídeo", tone: "#F5F2E9" }); }} />
                </Row>
              </div>
            </div>
          ))}

          {section("celebration", "Qual é o motivo?", "Nenhum motivo também é um ótimo motivo.", (
            <div>
              <div role="radiogroup" aria-label="Ocasião" className="grid gap-2">
                {OCCASIONS.map((o) => (
                  <Choice key={o.id} selected={c.occasion === o.id} image={o.image} title={o.name} line={o.line}
                    price={o.price ? brl(o.price) : "incluso"}
                    onClick={() => { patch({ occasion: o.id }); show({ image: o.image, kicker: "Celebration", title: o.name, tone: "#FF4D00" }); }} />
                ))}
              </div>
              <div className="mt-4">
                <Row title={DJ.name} line={DJ.line} price={brl(DJ.price)}>
                  <Switch on={c.dj} label={DJ.name} onChange={(v) => { patch({ dj: v }); show({ image: "e6_cinema", kicker: "Celebration", title: "Private DJ", tone: "#DFFF36" }); }} />
                </Row>
              </div>
            </div>
          ))}

          {section("supply", "O que eles levam para casa?", `Um kit para cada um dos ${c.guests} convidados. Peças avulsas ficam na Supply, logo abaixo.`, (
            <div>
              <div role="radiogroup" aria-label="Kit dos convidados" className="grid gap-2">
                {GUEST_KITS.map((k) => (
                  <Choice key={k.id} selected={c.guestKit === k.id} title={k.name} line={k.line || "Só o dia já basta."}
                    price={k.perGuest ? `${brl(k.perGuest)} / convidado` : undefined}
                    onClick={() => { patch({ guestKit: k.id }); show({ image: k.id === "none" ? "cm02_roupao" : "cm04_kit", kicker: "DAYOFF Supply", title: k.name, tone: "#F5F2E9" }); }} />
                ))}
              </div>
              <button type="button" onClick={() => scrollToId("supply")} className="label mt-5 inline-flex h-12 items-center rounded-full border border-salt/30 px-5 hover:bg-salt hover:text-midnight">
                Ver a coleção DROP 001 ↓
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* BARRA DE RESUMO: sempre acessível enquanto o configurador está na tela */}
      <div className="sticky bottom-0 z-30 border-t border-salt/12 bg-midnight/92 backdrop-blur-md">
        <div className="flex items-center gap-3 px-4 py-3 md:px-8">
          <button type="button" onClick={() => openPanel("summary")} className="min-w-0 flex-1 text-left" aria-label={`Abrir resumo. Total estimado ${brl(quote.total)}`}>
            <span className="label block text-salt/55">Total estimado · demonstrativo</span>
            <span className="flex items-baseline gap-3">
              <motion.span key={quote.total} initial={{ y: 8, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="display text-[30px] tabular-nums md:text-[38px]">{brl(quote.total)}</motion.span>
              <span className="label hidden text-acid sm:inline">{brl(quote.perGuest)} por convidado · {quote.guests} pessoas</span>
            </span>
          </button>
          <ol className="label hidden items-center gap-1 xl:flex" aria-label="Etapas">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => goto(i)} aria-current={s.id === step ? "step" : undefined}
                  className={`grid h-9 w-9 place-items-center rounded-full border transition-colors ${s.id === step ? "border-sunburn bg-sunburn" : "border-salt/20 hover:border-salt"}`}>
                  {s.n}
                </button>
              </li>
            ))}
          </ol>
          {!desktop && idx > 0 && (
            <button type="button" onClick={() => goto(idx - 1)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-salt/30 text-lg" aria-label="Etapa anterior">←</button>
          )}
          {!desktop && idx < STEPS.length - 1 ? (
            <button type="button" onClick={() => goto(idx + 1)} className="h-12 shrink-0 rounded-full bg-sunburn px-6 text-[13px] font-extrabold uppercase tracking-[0.06em]">Próximo</button>
          ) : (
            <button type="button" onClick={() => openPanel("summary")} className="h-12 shrink-0 rounded-full bg-sunburn px-6 text-[13px] font-extrabold uppercase tracking-[0.06em] transition-colors hover:bg-salt hover:text-midnight">
              <span className="hidden sm:inline">Ver resumo e solicitar</span><span className="sm:hidden">Resumo</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
