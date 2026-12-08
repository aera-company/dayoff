"use client";

import { useState } from "react";
import { ACTIVITIES, PARTIES, PREFS, SLOT_NAMES, STEPS, actById, type Activity, type StepId } from "@/config/noronha/activities";
import { whatsappUrl } from "@/config/integrations";
import { LIMITS, PRICES } from "@/config/noronha/pricing";
import { ISLAND_KIT, ISLAND_PRODUCTS } from "@/config/noronha/supply";
import { variantLabel, productBySku } from "@/config/supply";
import { dayTitle, encodeJourney, journeyText, priceOf } from "@/lib/island";
import { useIsland } from "@/lib/island-store";
import { brl } from "@/lib/quote";
import { useDayoff } from "@/lib/store";
import { Stepper, Switch, Tag } from "../dayoff/ui";
import { ProductArt } from "../dayoff/Supply";
import { Clip, Pic } from "./media";

/* SECTION · BUILD YOUR ISLAND ESCAPE · Island Experience Builder.
   Parte da viagem, não de um barco. Seis etapas em abas; a imagem responde
   à última escolha; o resumo fica sempre à vista (coluna presa no desktop,
   barra fixa no mobile). Roteiro e valores são ilustrativos. */

type Tab = "trip" | StepId | "supply" | "journey";
const TABS: { id: Tab; index: string; name: string }[] = [
  { id: "trip", index: "01", name: "Your trip" },
  { id: "ocean", index: "02", name: "Ocean" },
  { id: "explore", index: "03", name: "Explore" },
  { id: "taste", index: "04", name: "Taste" },
  { id: "supply", index: "05", name: "Supply" },
  { id: "journey", index: "06", name: "Your journey" },
];

const chip = (on: boolean) =>
  `label h-11 rounded-full border px-4 transition-colors ${on ? "border-acid bg-acid text-midnight" : "border-salt/30 hover:border-salt"}`;

function unitText(id: string) {
  const p = PRICES[id];
  return p.unit === "person" ? `${brl(p.value)} por pessoa` : `${brl(p.value)} por grupo de até ${p.capacity}`;
}

/* ---------- etapa 01 ---------- */
function Trip() {
  const { journey: j, patch } = useIsland();
  const field = "h-12 w-full rounded-full border border-salt/30 bg-transparent px-5 text-[15px] font-semibold text-salt [color-scheme:dark] focus:border-acid";
  return (
    <div className="grid gap-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2"><span className="label text-salt/60">Chegada</span>
          <input type="date" className={field} value={j.arrive} onChange={(e) => patch({ arrive: e.target.value, leave: "" })} />
        </label>
        <label className="grid gap-2"><span className="label text-salt/60">Saída</span>
          <input type="date" className={field} value={j.leave} min={j.arrive || undefined} disabled={!j.arrive} onChange={(e) => patch({ leave: e.target.value })} />
        </label>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="label mb-3 text-salt/60">Noites na ilha</p>
          <Stepper value={j.nights} min={LIMITS.nights.min} max={LIMITS.nights.max} label="Noites na ilha"
            onChange={(n) => patch(j.arrive ? { leave: "", nights: n } : { nights: n })} />
        </div>
        <div>
          <p className="label mb-3 text-salt/60">Viajantes</p>
          <Stepper value={j.people} min={LIMITS.people.min} max={LIMITS.people.max} label="Viajantes" onChange={(n) => patch({ people: n })} />
        </div>
      </div>
      <div>
        <p className="label mb-3 text-salt/60">Quem vai</p>
        <div role="radiogroup" aria-label="Quem vai" className="flex flex-wrap gap-2">
          {PARTIES.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={j.party === p.id} className={chip(j.party === p.id)}
              onClick={() => patch({ party: p.id, people: j.party === p.id ? j.people : p.people })}>{p.name}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="label mb-3 text-salt/60">O que pesa mais</p>
        <div className="flex flex-wrap gap-2">
          {PREFS.map((p) => {
            const on = j.prefs.includes(p.id);
            return <button key={p.id} type="button" aria-pressed={on} className={chip(on)}
              onClick={() => patch({ prefs: on ? j.prefs.filter((x) => x !== p.id) : [...j.prefs, p.id] })}>{p.name}</button>;
          })}
        </div>
      </div>
      <p className="text-[13px] leading-snug text-salt/55">Sem datas, o roteiro usa só o número de noites. Voo, hospedagem, taxa de preservação e ingresso do parque não entram na estimativa.</p>
    </div>
  );
}

/* ---------- etapas 02 a 04 ---------- */
function Row({ a }: { a: Activity }) {
  const { journey: j, has, toggle, setPeople, setFocus, plan } = useIsland();
  const on = has(a.id);
  const out = plan.unplaced.includes(a.id);
  return (
    <li className={`border-t border-salt/15 py-4 transition-colors ${on ? "" : "text-salt/75"}`} onMouseEnter={() => setFocus(a.id)} onFocus={() => setFocus(a.id)}>
      <div className="flex items-center gap-4">
        <Switch on={on} onChange={() => toggle(a.id)} label={a.name} tone="acid" />
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-extrabold leading-tight tracking-tight md:text-[20px]">{a.name}</p>
          <p className="mt-1 text-[13px] leading-snug text-salt/60">{a.hint} · {unitText(a.id)}</p>
          {a.conditional && <p className="label mt-2 inline-block rounded-full border border-acid/60 px-2.5 py-1 text-acid">{a.conditional}</p>}
        </div>
        {on && <span className="hidden text-[15px] font-extrabold tabular-nums sm:block">{brl(priceOf(a.id, j.picks[a.id]))}</span>}
      </div>
      {on && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pl-[72px]">
          <div className="flex items-center gap-4">
            <span className="label text-salt/60">Participantes</span>
            <Stepper value={j.picks[a.id]} min={1} max={j.people} label={`Participantes: ${a.name}`} onChange={(n) => setPeople(a.id, n)} />
          </div>
          <span className="text-[15px] font-extrabold tabular-nums sm:hidden">{brl(priceOf(a.id, j.picks[a.id]))}</span>
          {out && <span className="label text-sunburn">Não coube no roteiro</span>}
        </div>
      )}
    </li>
  );
}

function ActivityStep({ step }: { step: StepId }) {
  const s = STEPS.find((x) => x.id === step)!;
  return (
    <div>
      <p className="max-w-[40ch] text-[17px] font-medium leading-snug text-salt/75">{s.lead} Ligue o que entra e diga quantos vão: nem todo mundo precisa fazer tudo.</p>
      <ul className="mt-6">{ACTIVITIES.filter((a) => a.step === step).map((a) => <Row key={a.id} a={a} />)}</ul>
    </div>
  );
}

/* ---------- etapa 05 ---------- */
function SupplyStep() {
  const { bag, addToBag, setBagQty, openPanel, notify } = useDayoff();
  const qty = (sku: string) => bag.filter((b) => b.sku === sku).reduce((t, b) => t + b.qty, 0);
  const kitOn = qty(ISLAND_KIT.sku) > 0;
  const step = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-salt/30 text-lg leading-none hover:border-acid hover:bg-acid hover:text-midnight";
  return (
    <div>
      <div className="flex items-center gap-4 rounded-[10px] bg-acid p-4 text-midnight md:p-5">
        <Switch on={kitOn} onChange={(v) => { if (v) addToBag(ISLAND_KIT.sku, "midnight"); else setBagQty(ISLAND_KIT.sku, "midnight", 0); }} label={ISLAND_KIT.name} />
        <div className="hidden h-16 w-16 shrink-0 overflow-hidden rounded-[6px] sm:block"><ProductArt p={ISLAND_KIT} small /></div>
        <div className="min-w-0 flex-1">
          <p className="display text-[22px] md:text-[28px]">{ISLAND_KIT.name}</p>
          <p className="mt-1 text-[13px] font-medium leading-snug">{ISLAND_KIT.kind}. {ISLAND_KIT.line}</p>
        </div>
        <span className="text-[16px] font-extrabold tabular-nums">{brl(ISLAND_KIT.price)}</span>
      </div>
      <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-6">
        {ISLAND_PRODUCTS.map((p) => {
          const n = qty(p.sku);
          const v = p.variants[0].id;
          return (
            <li key={p.sku} className="flex items-center gap-3 border-t border-salt/15 py-3">
              <button type="button" onClick={() => openPanel({ product: p.sku })} className="h-16 w-14 shrink-0 overflow-hidden rounded-[6px]" aria-label={`Ver ${p.name}`}>
                <ProductArt p={p} small />
              </button>
              <button type="button" onClick={() => openPanel({ product: p.sku })} className="min-w-0 flex-1 text-left hover:text-acid">
                <span className="block truncate text-[16px] font-extrabold leading-tight">{p.name}</span>
                <span className="block truncate text-[12px] text-salt/55">{p.colorway} · {brl(p.price)}</span>
              </button>
              {n > 0 ? (
                <div className="flex items-center gap-2" role="group" aria-label={`Quantidade: ${p.name}`}>
                  <button type="button" className={step} onClick={() => setBagQty(p.sku, v, n - 1)} aria-label={`Menos: ${p.name}`}>−</button>
                  <span className="w-5 text-center text-[16px] font-extrabold tabular-nums" aria-live="polite">{n}</span>
                  <button type="button" className={step} onClick={() => addToBag(p.sku, v)} aria-label={`Mais: ${p.name}`}>+</button>
                </div>
              ) : (
                <button type="button" aria-label={`Adicionar ${p.name}`} onClick={() => { addToBag(p.sku, v); notify(`${p.name} na sacola`); }} className={step}>+</button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[13px] leading-snug text-salt/55">As peças entram na estimativa da jornada e na sacola do site. Coleção conceitual, fotos geradas com IA, sem checkout nesta fase.</p>
    </div>
  );
}

/* ---------- etapa 06 ---------- */
function YourJourney({ go }: { go: (t: Tab) => void }) {
  const { journey: j, plan, quote, move, canMove, toggle, reset } = useIsland();
  const { bag, notify, openPanel } = useDayoff();
  const [sent, setSent] = useState(false);
  const text = journeyText(j, plan, quote);
  const link = () => `${window.location.origin}/noronha#j=${encodeURIComponent(encodeJourney(j))}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text}\n\n${link()}`); notify("Proposta copiada"); }
    catch { notify("Não foi possível copiar"); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Minha jornada DAYOFF em Noronha", text, url: link() }); } catch { /* cancelado */ } }
    else copy();
  };
  const request = () => {
    const wa = whatsappUrl(text);
    if (wa) window.open(wa, "_blank", "noopener"); else setSent(true);
  };
  const empty = !quote.lines.length;
  const arrow = "grid h-9 w-9 place-items-center rounded-full border border-salt/30 text-[13px] leading-none hover:border-acid hover:text-acid disabled:opacity-20 disabled:hover:border-salt/30 disabled:hover:text-current";

  return (
    <div>
      {empty ? (
        <div className="rounded-[10px] border border-salt/20 p-6">
          <p className="display text-[30px]">Jornada vazia.</p>
          <p className="mt-3 max-w-[36ch] text-[15px] leading-snug text-salt/70">Ligue pelo menos uma experiência nas etapas 02 a 04 para ver a proposta.</p>
          <button type="button" className={`${chip(true)} mt-5`} onClick={() => go("ocean")}>Escolher experiências</button>
        </div>
      ) : (
        <ol className="grid gap-2">
          {plan.days.map((d) => (
            <li key={d.index} className="grid gap-3 rounded-[10px] bg-salt/[0.06] p-4 md:grid-cols-[150px_1fr] md:p-5">
              <div>
                <p className="display text-[26px]">{dayTitle(d).split(" · ")[0]}</p>
                <p className="label mt-1.5 text-salt/55">{d.date ? dayTitle(d).split(" · ")[1] : d.kind === "arrival" ? "Chegada" : d.kind === "departure" ? "Volta" : "Na ilha"}</p>
              </div>
              {d.items.length ? (
                <ul className="grid gap-2">
                  {d.items.map((it) => {
                    const a = actById(it.id)!;
                    return (
                      <li key={it.id} className="flex items-center gap-3">
                        <span className="label w-[74px] shrink-0 text-acid">{SLOT_NAMES[it.slot]}</span>
                        <span className="min-w-0 flex-1 text-[15px] font-bold leading-tight">{a.name}<span className="block text-[12px] font-medium text-salt/55">{it.people} de {j.people} · {brl(priceOf(it.id, it.people))}</span></span>
                        <button type="button" className={arrow} disabled={!canMove(it.id, -1)} onClick={() => move(it.id, -1)} aria-label={`Mover ${a.name} para um dia antes`}>↑</button>
                        <button type="button" className={arrow} disabled={!canMove(it.id, 1)} onClick={() => move(it.id, 1)} aria-label={`Mover ${a.name} para um dia depois`}>↓</button>
                        <button type="button" className={arrow} onClick={() => toggle(it.id)} aria-label={`Remover ${a.name}`}>×</button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="self-center text-[14px] text-salt/45">{d.kind === "departure" ? "Manhã livre antes do voo." : "Dia livre."}</p>
              )}
            </li>
          ))}
        </ol>
      )}

      {[...plan.notices, ...plan.warnings].length > 0 && (
        <ul className="mt-4 grid gap-2">
          {[...plan.notices, ...plan.warnings].map((w) => (
            <li key={w} className="flex gap-3 text-[13px] leading-snug text-salt/75"><span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-acid" />{w}</li>
          ))}
        </ul>
      )}

      {!empty && (
        <div className="mt-6 rounded-[10px] bg-salt p-5 text-midnight md:p-6">
          <ul className="grid gap-1.5 text-[14px]">
            <li className="flex justify-between gap-4"><span>Experiências ({quote.lines.length})</span><span className="font-bold tabular-nums">{brl(quote.experiences)}</span></li>
            <li className="flex justify-between gap-4"><span>Curadoria DAYOFF</span><span className="font-bold tabular-nums">{brl(quote.curation)}</span></li>
            <li className="flex justify-between gap-4">
              <button type="button" className="underline underline-offset-4" onClick={() => openPanel("bag")}>Island Supply ({bag.reduce((s, b) => s + b.qty, 0)})</button>
              <span className="font-bold tabular-nums">{brl(quote.supply)}</span>
            </li>
          </ul>
          {bag.length > 0 && (
            <p className="mt-2 text-[12px] leading-snug text-midnight/60">{bag.map((b) => { const p = productBySku(b.sku); return p ? `${b.qty} × ${p.name}${variantLabel(p, b.variant) ? ` (${variantLabel(p, b.variant)})` : ""}` : ""; }).filter(Boolean).join(" · ")}</p>
          )}
          <div className="mt-4 flex items-end justify-between gap-4 border-t border-midnight/15 pt-4">
            <span className="label">Estimativa total</span>
            <span className="display text-[40px] tabular-nums md:text-[52px]" aria-live="polite">{brl(quote.total)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-4"><span className="label text-midnight/60">Por pessoa</span><span className="text-[18px] font-extrabold tabular-nums">{brl(quote.perPerson)}</span></div>
          <p className="mt-3 text-[12px] leading-snug text-midnight/60">Valores e roteiro ilustrativos. Não é reserva, cotação nem confirmação de disponibilidade. DAYOFF é um projeto conceitual da AERA.</p>

          {sent ? (
            <div className="mt-5 rounded-[10px] bg-acid p-5" role="status">
              <p className="display text-[26px]">Modo demonstração.</p>
              <p className="mt-2 text-[14px] font-medium leading-snug">Nada foi enviado e nenhum dado foi coletado. Numa operação real, esta proposta seguiria para a equipe DAYOFF pelo WhatsApp ou CRM, que confirmaria datas e operadores.</p>
            </div>
          ) : (
            <button type="button" onClick={request} className="mt-5 h-14 w-full rounded-full bg-midnight text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt transition-colors hover:bg-ocean">Quero viver meu DAYOFF</button>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Copiar proposta</button>
            <button type="button" onClick={share} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Compartilhar</button>
          </div>
        </div>
      )}
      <button type="button" onClick={() => { reset(); setSent(false); notify("Jornada zerada"); }} className="label mt-5 text-salt/55 underline underline-offset-4 hover:text-acid">Começar de novo</button>
    </div>
  );
}

/* ---------- o builder ---------- */
export function Builder() {
  const { journey: j, plan, quote, focus } = useIsland();
  const [tab, setTab] = useState<Tab>("trip");
  const i = TABS.findIndex((t) => t.id === tab);
  const count = Object.keys(j.picks).length;

  // a imagem responde à última escolha; sem escolha, à etapa
  const fallback: Record<Tab, string> = { trip: "arrival", ocean: "deep-blue", explore: "wild-trails", taste: "island-table", supply: "", journey: "golden-hours" };
  const fa = focus && tab !== "trip" && tab !== "supply" && tab !== "journey" ? actById(focus) : null;
  const visual = fa ? { key: fa.id, clip: fa.clip, image: fa.image, name: fa.name } : { key: tab, clip: fallback[tab] || undefined, image: "n18", name: TABS[i].name };
  const go = (t: Tab) => { setTab(t); document.getElementById("builder-panel")?.scrollIntoView({ block: "nearest" }); };

  return (
    <section id="builder" className="on-dark relative bg-midnight px-4 pb-28 pt-24 text-salt md:px-8 md:pb-36 md:pt-36" aria-label="Island Experience Builder">
      <Tag className="text-acid">Build your island escape</Tag>
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="display text-[15.5vw] md:text-[9.4vw]">Your island<span className="text-acid">.</span><br />Your rules<span className="text-acid">.</span></h2>
        <p className="max-w-[30ch] text-[19px] font-semibold leading-tight md:pb-3 md:text-right">Escolha suas experiências. A DAYOFF conecta o resto.</p>
      </div>

      <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-12 md:gap-10">
        {/* visual + resumo: presos no desktop */}
        <aside className="min-w-0 md:col-span-5">
          <div className="md:sticky md:top-20">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-salt/5 md:aspect-[4/5] md:max-h-[50svh] md:w-full">
              <div key={visual.key} className="nr-pill-in absolute inset-0">
                {tab === "supply" && !fa ? <ProductArt p={ISLAND_KIT} /> : visual.clip ? <Clip id={visual.clip} /> : <Pic id={visual.image} alt="" sizes="(min-width:768px) 40vw, 100vw" />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-transparent" />
              <p className="display absolute bottom-4 left-4 right-4 text-[7vw] md:text-[2.6vw]">{visual.name}<span className="text-acid">.</span></p>
            </div>
            <div className="mt-3 hidden items-end justify-between gap-4 rounded-[6px] bg-salt/[0.06] p-4 md:flex">
              <div>
                <p className="label text-salt/55">{j.nights + 1} dias · {j.people} {j.people === 1 ? "viajante" : "viajantes"} · {count} {count === 1 ? "experiência" : "experiências"}</p>
                <p className="display mt-2 text-[40px] tabular-nums" aria-live="polite">{brl(quote.total)}</p>
                <p className="label mt-1 text-acid">{brl(quote.perPerson)} por pessoa · estimativa</p>
              </div>
              <button type="button" onClick={() => go("journey")} className="label h-11 shrink-0 rounded-full bg-acid px-5 text-midnight hover:bg-salt">Ver jornada</button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 md:col-span-7">
          <div role="tablist" aria-label="Etapas" className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="builder-panel" onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-left transition-colors ${tab === t.id ? "border-acid bg-acid text-midnight" : "border-salt/25 hover:border-salt"}`}>
                <span className="label flex items-center gap-2"><span className="opacity-60">{t.index}</span>{t.name}</span>
              </button>
            ))}
          </div>

          <div id="builder-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8 scroll-mt-24 md:min-h-[520px]">
            <h3 className="display mb-6 text-[9.6vw] md:text-[4vw]">
              <span className="text-acid">{TABS[i].index}</span> {tab === "trip" ? "Your trip" : tab === "supply" ? "Island Supply" : tab === "journey" ? "Your journey" : STEPS.find((s) => s.id === tab)!.title}
            </h3>
            {tab === "trip" && <Trip />}
            {(tab === "ocean" || tab === "explore" || tab === "taste") && <ActivityStep step={tab} />}
            {tab === "supply" && <SupplyStep />}
            {tab === "journey" && <YourJourney go={go} />}
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-salt/15 pt-5">
            <button type="button" disabled={i === 0} onClick={() => go(TABS[i - 1].id)} className="label h-12 rounded-full border border-salt/30 px-5 hover:border-salt disabled:opacity-25">Voltar</button>
            {i < TABS.length - 1 ? (
              <button type="button" onClick={() => go(TABS[i + 1].id)} className="label h-12 rounded-full bg-acid px-6 text-midnight hover:bg-salt">Próxima: {TABS[i + 1].name}</button>
            ) : <span className="label text-salt/50">Proposta ilustrativa</span>}
          </div>
          {plan.unplaced.length > 0 && tab !== "journey" && (
            <p className="label mt-4 text-sunburn">{plan.unplaced.length} {plan.unplaced.length === 1 ? "atividade não coube" : "atividades não couberam"} na estadia. Veja em Your journey.</p>
          )}
        </div>
      </div>

      {/* mobile: resumo financeiro sempre acessível dentro do builder */}
      <div className="sticky bottom-3 z-30 mt-8 flex items-center justify-between gap-3 rounded-full bg-acid py-2 pl-5 pr-2 text-midnight shadow-[0_10px_40px_rgba(0,0,0,.45)] md:hidden">
        <p className="min-w-0 leading-tight">
          <span className="block text-[17px] font-extrabold tabular-nums">{brl(quote.total)}</span>
          <span className="label block truncate">{brl(quote.perPerson)} por pessoa · {count} exp.</span>
        </p>
        <button type="button" onClick={() => go("journey")} className="label h-11 shrink-0 rounded-full bg-midnight px-5 text-salt">Ver jornada</button>
      </div>
    </section>
  );
}
