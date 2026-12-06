"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  DEEP_BLUE_MODES, EXPERIENCES, OCCASIONS, RHYTHMS, SLOT_NAMES, expById, type Slot,
} from "@/config/noronha/experiences";
import { LIMITS } from "@/config/noronha/pricing";
import { encodeJourney, journeyText, type Day } from "@/lib/island";
import { useIsland } from "@/lib/island-store";
import { brl } from "@/lib/quote";
import { useDayoff } from "@/lib/store";
import { Reveal, Sheet, Stepper, Tag } from "../dayoff/ui";
import { Pic } from "./media";

const SLOTS: Slot[] = ["morning", "afternoon", "sunset", "night"];

function dayLabel(d: Day, date: string) {
  const kind = d.kind === "arrival" ? " · chegada" : d.kind === "departure" ? " · partida" : "";
  if (!date) return `Dia ${d.index + 1}${kind}`;
  const dt = new Date(`${date}T12:00:00`);
  dt.setDate(dt.getDate() + d.index);
  const f = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).format(dt).replace(/\./g, "");
  return `${f}${kind}`;
}

function Segmented<T extends string>({
  value, options, onChange, label,
}: { value: T; options: readonly { id: T; name: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`label h-11 rounded-full border px-4 transition-colors ${value === o.id ? "border-acid bg-acid text-midnight" : "border-salt/30 hover:border-salt"}`}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-salt/15 py-7">
      <p className="label text-acid">{n}</p>
      <h3 className="mt-2 text-[22px] font-extrabold leading-tight md:text-[26px]">{title}</h3>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Timeline() {
  const { journey, plan } = useIsland();
  return (
    <ol className="grid gap-3">
      {plan.days.map((d) => {
        const items = SLOTS.filter((s) => d.slots[s]);
        return (
          <li key={d.index} className="rounded-[18px] border border-salt/15 p-4">
            <p className="label text-salt/60">{dayLabel(d, journey.date)}</p>
            {items.length ? (
              <ul className="mt-3 grid gap-2">
                {items.map((s) => {
                  const e = expById(d.slots[s]!);
                  return (
                    <motion.li layout key={s + e.id} className="flex items-center gap-3">
                      <span className="label w-[76px] shrink-0 text-salt/50">{SLOT_NAMES[s]}</span>
                      <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full"><Pic id={e.image} alt="" sizes="40px" /></span>
                      <span className="text-[15px] font-bold">{e.name}</span>
                    </motion.li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-[14px] text-salt/45">Dia livre. Praia, rede, nada.</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Totals({ compact = false }: { compact?: boolean }) {
  const { quote, journey } = useIsland();
  return (
    <div className={compact ? "" : "rounded-[24px] bg-acid p-5 text-midnight"}>
      <div className="flex items-end justify-between gap-4">
        <span className="label">Total demonstrativo</span>
        <span className="display text-[36px] tabular-nums md:text-[40px]" aria-live="polite">{brl(quote.total)}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <span className="label">{journey.people === 1 ? "Uma pessoa" : `Por pessoa · ${journey.people} pessoas`}</span>
        <span className="text-[17px] font-extrabold tabular-nums">{brl(quote.perPerson)}</span>
      </div>
    </div>
  );
}

function JourneySheet() {
  const { journey, plan, quote, open, setOpen, reset } = useIsland();
  const { notify } = useDayoff();
  const [sent, setSent] = useState(false);
  const text = journeyText(journey, plan, quote, (d) => dayLabel(d, journey.date));
  const link = () => `${window.location.origin}${window.location.pathname}#j=${encodeURIComponent(encodeJourney(journey))}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text}\n\n${link()}`); notify("Resumo copiado"); }
    catch { notify("Não foi possível copiar"); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Minha DAYOFF em Noronha", text, url: link() }); } catch { /* cancelado */ } }
    else copy();
  };
  return (
    <Sheet open={open} onClose={() => setOpen(false)} title="Sua jornada · Noronha">
      <h3 className="display text-[44px]">Sua<br />ilha<span className="text-ocean">.</span></h3>
      <p className="mt-4 text-[15px] font-semibold">{journey.nights + 1} dias · {journey.people} {journey.people === 1 ? "pessoa" : "pessoas"}</p>
      <ul className="mt-6">
        {quote.lines.map((l) => (
          <li key={l.id} className="flex items-baseline justify-between gap-4 border-t border-midnight/15 py-3">
            <span className="text-[15px] font-bold leading-tight">
              {l.label}{l.times > 1 ? ` × ${l.times}` : ""}
              <span className="block text-[12px] font-medium text-midnight/55">{l.unit}</span>
            </span>
            <span className="text-[15px] font-extrabold tabular-nums">{brl(l.total)}</span>
          </li>
        ))}
        <li className="flex items-baseline justify-between gap-4 border-t border-midnight/15 py-3 text-[14px] text-midnight/65">
          <span>Curadoria DAYOFF (12%)</span><span className="tabular-nums">{brl(quote.curation)}</span>
        </li>
      </ul>
      <div className="rounded-[24px] bg-midnight p-5 text-salt">
        <div className="flex items-end justify-between gap-4"><span className="label">Total demonstrativo</span><span className="display text-[38px] tabular-nums">{brl(quote.total)}</span></div>
        <div className="mt-1 flex items-baseline justify-between text-acid"><span className="label">Por pessoa</span><span className="text-[17px] font-extrabold tabular-nums">{brl(quote.perPerson)}</span></div>
      </div>
      <p className="mt-3 text-[12px] leading-snug text-midnight/60">
        Valor demonstrativo. Não é reserva nem cotação. Taxas oficiais da ilha e do parque são cobradas à parte pelos órgãos responsáveis. Hospedagem e voo não incluídos.
      </p>
      {sent ? (
        <div className="mt-5 rounded-[24px] bg-acid p-5" role="status">
          <p className="display text-[26px]">Modo demonstração.</p>
          <p className="mt-2 text-[14px] font-medium leading-snug">Este é um projeto conceitual. Nenhum dado foi enviado.</p>
        </div>
      ) : (
        <button type="button" onClick={() => setSent(true)} className="mt-5 h-14 w-full rounded-full bg-midnight text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-ocean">
          Solicitar proposta (demo)
        </button>
      )}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Copiar resumo</button>
        <button type="button" onClick={share} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Compartilhar</button>
      </div>
      <button type="button" onClick={() => { reset(); setSent(false); notify("Jornada zerada"); }} className="label mt-4 text-midnight/55 underline underline-offset-4 hover:text-ocean">Começar de novo</button>
    </Sheet>
  );
}

export function IslandBuilder() {
  const { journey, plan, patch, setPick, setOpen } = useIsland();
  return (
    <section id="builder" className="on-dark relative bg-midnight px-4 pb-32 pt-24 text-salt md:px-8 md:pb-36 md:pt-36">
      <Reveal><Tag className="text-acid">Island Experience Builder</Tag></Reveal>
      <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 className="display text-[17vw] md:text-[10vw]">Build your<br /><span className="text-acid">island.</span></h2>
        <p className="max-w-[34ch] text-[17px] font-medium leading-snug text-salt/75 md:pb-4 md:text-right">
          Diga quando, quantos e o que quer viver. A gente organiza os dias.
        </p>
      </div>

      <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <Step n="01" title="Quando você vai?">
            <div className="flex flex-wrap items-end gap-8">
              <label className="grid gap-2">
                <span className="label text-salt/60">Chegada (opcional)</span>
                <input
                  type="date"
                  value={journey.date}
                  onChange={(e) => patch({ date: e.target.value })}
                  className="h-12 rounded-full border border-salt/30 bg-transparent px-5 text-[15px] font-semibold text-salt"
                />
              </label>
              <div className="grid gap-2">
                <span className="label text-salt/60">Noites</span>
                <Stepper value={journey.nights} min={LIMITS.nights.min} max={LIMITS.nights.max} onChange={(v) => patch({ nights: v })} label="Noites" />
              </div>
            </div>
          </Step>

          <Step n="02" title="Quantas pessoas?">
            <Stepper value={journey.people} min={LIMITS.people.min} max={LIMITS.people.max} onChange={(v) => patch({ people: v })} label="Pessoas" />
          </Step>

          <Step n="03" title="O que entra na sua ilha?">
            <ul className="grid gap-2">
              {EXPERIENCES.map((e) => {
                const n = journey.picks[e.id];
                const max = e.id === "deep-blue" && journey.dbMode === "batismo" ? 1 : e.max;
                return (
                  <li key={e.id} className={`rounded-[18px] border p-3 transition-colors md:p-4 ${n ? "border-acid/70 bg-salt/[0.04]" : "border-salt/15"}`}>
                    <div className="flex items-center gap-3 md:gap-4">
                      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-[12px]"><Pic id={e.image} alt="" sizes="60px" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-extrabold leading-tight">{e.name}</p>
                        <p className="text-[13px] text-salt/60">{e.short}</p>
                      </div>
                      <Stepper value={n} min={0} max={max} onChange={(v) => setPick(e.id, v)} label={e.name} />
                    </div>
                    {e.id === "deep-blue" && n > 0 && (
                      <div className="mt-4 pl-0 md:pl-[72px]">
                        <Segmented value={journey.dbMode} options={DEEP_BLUE_MODES} onChange={(v) => patch({ dbMode: v })} label="Tipo de mergulho" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Step>

          <Step n="04" title="Seu ritmo">
            <Segmented value={journey.rhythm} options={RHYTHMS} onChange={(v) => patch({ rhythm: v })} label="Ritmo" />
            <p className="mt-3 text-[13px] text-salt/55">
              {journey.rhythm === "selvagem" ? "Até três atividades por dia." : journey.rhythm === "equilibrado" ? "Até duas atividades por dia." : "Uma atividade por dia, mais a mesa e o pôr do sol."}
            </p>
          </Step>

          <Step n="05" title="Alguma ocasião?">
            <Segmented value={journey.occasion} options={OCCASIONS} onChange={(v) => patch({ occasion: v })} label="Ocasião" />
          </Step>
        </div>

        <aside className="md:col-span-5" aria-label="Sua jornada">
          <div className="md:sticky md:top-24">
            <p className="label text-salt/60">Sua jornada · {plan.days.length} dias</p>
            <div className="mt-4"><Timeline /></div>
            {plan.warnings.length > 0 && (
              <ul className="mt-4 grid gap-2" aria-live="polite">
                {plan.warnings.map((w) => (
                  <li key={w} className="flex gap-3 rounded-[14px] border border-acid/40 p-3 text-[14px] leading-snug">
                    <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-acid" />{w}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 hidden md:block"><Totals /></div>
            <button type="button" onClick={() => setOpen(true)} className="mt-3 hidden h-14 w-full rounded-full bg-salt text-[14px] font-extrabold uppercase tracking-[0.06em] text-midnight transition-colors hover:bg-acid md:block">
              Ver minha jornada
            </button>
            <p className="label mt-3 text-salt/45">Valor demonstrativo. Não é reserva nem cotação.</p>
          </div>
        </aside>
      </div>

      {/* barra fixa no mobile */}
      <div className="sticky bottom-3 z-30 mt-10 flex items-center justify-between gap-3 rounded-full bg-acid py-2 pl-5 pr-2 text-midnight shadow-[0_10px_30px_rgba(0,0,0,.35)] md:hidden">
        <div className="min-w-0">
          <p className="label leading-none">Total demo</p>
          <IslandTotalValue />
        </div>
        <button type="button" onClick={() => setOpen(true)} className="h-12 shrink-0 rounded-full bg-midnight px-5 text-[13px] font-extrabold uppercase tracking-[0.06em] text-salt">
          Ver jornada
        </button>
      </div>

      <JourneySheet />
    </section>
  );
}

function IslandTotalValue() {
  const { quote } = useIsland();
  return <p className="display mt-1 text-[24px] tabular-nums">{brl(quote.total)}</p>;
}
