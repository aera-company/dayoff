/* DAYOFF Noronha Edition · Island Experience Builder.
   Funções puras: saneamento, agenda por dias, valores demonstrativos e link.
   Testes em tools/island.test.ts. */
import {
  DEEP_BLUE_MODES, EXPERIENCES, OCCASIONS, RHYTHMS,
  type DeepBlueMode, type ExpId, type OccasionId, type RhythmId, type Slot,
} from "../config/noronha/experiences";
import { CURATION_RATE, DEEP_BLUE_PRICES, LIMITS, PRICES, type Price } from "../config/noronha/pricing";

export type Journey = {
  date: string; // AAAA-MM-DD ou ""
  nights: number;
  people: number;
  picks: Record<ExpId, number>;
  dbMode: DeepBlueMode;
  rhythm: RhythmId;
  occasion: OccasionId;
};

const EXP_IDS = EXPERIENCES.map((e) => e.id);
const zeroPicks = () => Object.fromEntries(EXP_IDS.map((id) => [id, 0])) as Record<ExpId, number>;

export const DEFAULT_JOURNEY: Journey = {
  date: "",
  nights: LIMITS.nights.default,
  people: LIMITS.people.default,
  picks: { ...zeroPicks(), "ocean-flow": 1, "deep-blue": 1, "golden-hours": 1 },
  dbMode: "snorkel",
  rhythm: "equilibrado",
  occasion: "nenhuma",
};

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(Number.isFinite(n) ? n : a)));
export const isScuba = (m: DeepBlueMode) => DEEP_BLUE_MODES.find((x) => x.id === m)!.scuba;

export function sanitizeJourney(j: Journey): Journey {
  const picks = zeroPicks();
  for (const e of EXPERIENCES) picks[e.id] = clamp(j.picks?.[e.id] ?? 0, 0, e.max);
  const dbMode = DEEP_BLUE_MODES.some((m) => m.id === j.dbMode) ? j.dbMode : "snorkel";
  if (dbMode === "batismo") picks["deep-blue"] = Math.min(picks["deep-blue"], 1);
  return {
    date: /^\d{4}-\d{2}-\d{2}$/.test(j.date) ? j.date : "",
    nights: clamp(j.nights, LIMITS.nights.min, LIMITS.nights.max),
    people: clamp(j.people, LIMITS.people.min, LIMITS.people.max),
    picks,
    dbMode,
    rhythm: RHYTHMS.some((r) => r.id === j.rhythm) ? j.rhythm : "equilibrado",
    occasion: OCCASIONS.some((o) => o.id === j.occasion) ? j.occasion : "nenhuma",
  };
}

/* ---------- agenda ---------- */

export type Day = { index: number; kind: "arrival" | "middle" | "departure"; slots: Partial<Record<Slot, ExpId>> };
export type Plan = { days: Day[]; placed: Record<ExpId, number>; overflow: ExpId[]; warnings: string[] };

const ACTIVE: Slot[] = ["morning", "afternoon"];
const ORDER: ExpId[] = ["ocean-flow", "deep-blue", "island-cruise", "wild-trails", "water-ride", "golden-hours", "island-table"];

function daySlots(kind: Day["kind"]): Slot[] {
  if (kind === "arrival") return ["afternoon", "sunset", "night"];
  if (kind === "departure") return ["morning"];
  return ["morning", "afternoon", "sunset", "night"];
}

export function planIsland(input: Journey): Plan {
  const j = sanitizeJourney(input);
  const total = j.nights + 1;
  const days: Day[] = Array.from({ length: total }, (_, i) => ({
    index: i,
    kind: i === 0 ? "arrival" : i === total - 1 ? "departure" : "middle",
    slots: {},
  }));
  const perDay = RHYTHMS.find((r) => r.id === j.rhythm)!.perDay;
  const scuba = isScuba(j.dbMode);
  const placed = zeroPicks();
  const overflow: ExpId[] = [];
  const activeCount = (d: Day) => ACTIVE.filter((s) => d.slots[s]).length;

  for (const id of ORDER) {
    const exp = EXPERIENCES.find((e) => e.id === id)!;
    for (let n = 0; n < j.picks[id]; n++) {
      // espalha: primeiro os dias com menos atividades
      const candidates = [...days].sort((a, b) => activeCount(a) - activeCount(b) || a.index - b.index);
      let ok = false;
      for (const d of candidates) {
        if (id === "deep-blue" && scuba && d.kind === "departure") continue;
        const sameDayRepeat = Object.values(d.slots).includes(id);
        if (sameDayRepeat && id !== "island-table") continue;
        for (const s of exp.slots) {
          if (!daySlots(d.kind).includes(s) || d.slots[s]) continue;
          if (ACTIVE.includes(s) && activeCount(d) >= perDay) continue;
          // cilindro: nada na tarde da véspera da partida
          if (id === "deep-blue" && scuba && s === "afternoon" && d.index === total - 2) continue;
          d.slots[s] = id;
          placed[id]++;
          ok = true;
          break;
        }
        if (ok) break;
      }
      if (!ok) overflow.push(id);
    }
  }

  const warnings: string[] = [];
  if (overflow.length) warnings.push("Sua ilha está cheia: aumente as noites ou troque o ritmo para Selvagem.");
  if (j.people > LIMITS.people.bigGroup) warnings.push("Grupos grandes podem precisar de mais de uma saída por experiência.");
  if (placed["deep-blue"] && scuba) warnings.push("Deixamos o mergulho com cilindro longe do dia do voo de volta.");
  return { days, placed, overflow, warnings };
}

/* ---------- valores demonstrativos ---------- */

export type IslandLine = { id: ExpId; label: string; times: number; unit: string; total: number };
export type IslandQuote = { lines: IslandLine[]; subtotal: number; curation: number; total: number; perPerson: number };

function priceFor(id: ExpId, mode: DeepBlueMode): Price {
  return id === "deep-blue" ? DEEP_BLUE_PRICES[mode] : PRICES[id];
}

export function quoteIsland(input: Journey, plan = planIsland(input)): IslandQuote {
  const j = sanitizeJourney(input);
  const lines: IslandLine[] = [];
  for (const e of EXPERIENCES) {
    const times = plan.placed[e.id];
    if (!times) continue;
    const p = priceFor(e.id, j.dbMode);
    const once = p.unit === "person" ? p.value * j.people : p.value * Math.ceil(j.people / p.capacity);
    const label = e.id === "deep-blue" ? `${e.name} · ${DEEP_BLUE_MODES.find((m) => m.id === j.dbMode)!.name}` : e.name;
    const unit = p.unit === "person" ? `${brlPlain(p.value)} por pessoa` : `${brlPlain(p.value)} por grupo de até ${p.capacity}`;
    lines.push({ id: e.id, label, times, unit, total: once * times });
  }
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const curation = Math.round(subtotal * CURATION_RATE);
  const total = subtotal + curation;
  return { lines, subtotal, curation, total, perPerson: Math.ceil(total / j.people) };
}

const brlPlain = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);

/* ---------- link compartilhado: #j=<estado> ---------- */

export function encodeJourney(j: Journey): string {
  return [j.date || "0", j.nights, j.people, j.rhythm, j.occasion, j.dbMode, ...EXP_IDS.map((id) => j.picks[id])].join("~");
}

export function decodeJourney(s: string): Journey | null {
  const p = s.split("~");
  if (p.length !== 6 + EXP_IDS.length) return null;
  const picks = zeroPicks();
  EXP_IDS.forEach((id, i) => (picks[id] = Number(p[6 + i]) || 0));
  return sanitizeJourney({
    date: p[0] === "0" ? "" : p[0],
    nights: Number(p[1]),
    people: Number(p[2]),
    rhythm: p[3] as RhythmId,
    occasion: p[4] as OccasionId,
    dbMode: p[5] as DeepBlueMode,
    picks,
  });
}

/* ---------- resumo em texto ---------- */

export function journeyText(j: Journey, plan: Plan, q: IslandQuote, dayLabel: (d: Day) => string): string {
  const lines = [
    `DAYOFF · Noronha Edition`,
    `Minha jornada: ${j.nights + 1} dias, ${j.people} ${j.people === 1 ? "pessoa" : "pessoas"}`,
    "",
    ...plan.days.flatMap((d) => {
      const items = (Object.entries(d.slots) as [Slot, ExpId][]).map(([, id]) => EXPERIENCES.find((e) => e.id === id)!.name);
      return items.length ? [`${dayLabel(d)}: ${items.join(", ")}`] : [];
    }),
    "",
    `Total demonstrativo: ${brlPlain(q.total)} (${brlPlain(q.perPerson)} por pessoa)`,
    `Valor demonstrativo. Não é reserva nem cotação. Projeto conceitual da AERA.`,
  ];
  return lines.join("\n");
}
