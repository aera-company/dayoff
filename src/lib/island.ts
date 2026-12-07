/* DAYOFF Noronha Edition · Island Experience Builder.
   Funções puras: saneamento, roteiro ilustrativo por dias, valores
   demonstrativos, link e resumo. Testes em tools/island.test.ts.
   O roteiro é uma proposta de organização: não confirma horário,
   disponibilidade nem reserva. */
import { ACTIVITIES, PARTIES, PREFS, SLOT_NAMES, type Activity, type PartyId, type PrefId, type Slot } from "../config/noronha/activities";
import { CURATION_RATE, LIMITS, PRICES } from "../config/noronha/pricing";
import { RULES } from "../config/noronha/rules";

export type Journey = {
  arrive: string;                 // AAAA-MM-DD ou ""
  leave: string;                  // AAAA-MM-DD ou ""
  nights: number;                 // usado quando não há datas; com datas, é derivado
  people: number;
  party: PartyId;
  prefs: PrefId[];
  picks: Record<string, number>;  // participantes por atividade (0 = fora)
  pin: Record<string, number>;    // dia preferido de cada atividade (índice)
};

export const DEFAULT_JOURNEY: Journey = {
  arrive: "", leave: "", nights: LIMITS.nights.default, people: LIMITS.people.default,
  party: "casal", prefs: [],
  picks: { snorkel: 2, canoa: 2, sunset: 2, jantar: 2 },
  pin: {},
};

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(Number.isFinite(n) ? n : a)));
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00Z"));
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
export const addDays = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);

export function sanitizeJourney(j: Journey): Journey {
  const people = clamp(j.people, LIMITS.people.min, LIMITS.people.max);
  const arrive = isDate(j.arrive) ? j.arrive : "";
  let leave = isDate(j.leave) ? j.leave : "";
  let nights = clamp(j.nights, LIMITS.nights.min, LIMITS.nights.max);
  if (arrive && leave) {
    const d = dayDiff(arrive, leave);
    if (d < LIMITS.nights.min) leave = addDays(arrive, LIMITS.nights.min);
    else if (d > LIMITS.nights.max) leave = addDays(arrive, LIMITS.nights.max);
    nights = dayDiff(arrive, leave);
  } else leave = arrive ? addDays(arrive, nights) : "";
  const picks: Record<string, number> = {};
  const pin: Record<string, number> = {};
  for (const a of ACTIVITIES) {
    const n = clamp(j.picks?.[a.id] ?? 0, 0, people);
    if (n > 0) picks[a.id] = n;
    const p = j.pin?.[a.id];
    if (n > 0 && Number.isInteger(p) && p >= 0 && p <= nights) pin[a.id] = p;
  }
  return {
    arrive, leave, nights, people,
    party: PARTIES.some((p) => p.id === j.party) ? j.party : "casal",
    prefs: (j.prefs ?? []).filter((p, i, all) => PREFS.some((x) => x.id === p) && all.indexOf(p) === i),
    picks, pin,
  };
}

/* ---------- roteiro ilustrativo ---------- */

export type DayKind = "arrival" | "middle" | "departure";
export type Placed = { id: string; slot: Slot; people: number };
export type Day = { index: number; kind: DayKind; date: string; items: Placed[] };
export type Plan = { days: Day[]; unplaced: string[]; warnings: string[]; notices: string[] };

const ACTIVE: Slot[] = ["morning", "afternoon"];
const SLOT_ORDER: Slot[] = ["morning", "afternoon", "sunset", "night"];
const act = (id: string) => ACTIVITIES.find((a) => a.id === id)!;

function slotsOf(kind: DayKind): Slot[] {
  if (kind === "arrival") return RULES.arrivalSlots as Slot[];
  if (kind === "departure") return RULES.departureSlots as Slot[];
  return SLOT_ORDER;
}

/* Horas entre o fim do turno e o voo de volta. */
export function hoursToFlight(dayIndex: number, slot: Slot, lastDay: number) {
  return (lastDay - dayIndex) * 24 + RULES.flightHour - RULES.slotEndHour[slot];
}

/* Por que a atividade não cabe neste dia e turno (null = cabe). */
function blocked(a: Activity, d: Day, s: Slot, lastDay: number): string | null {
  if (!a.slots.includes(s)) return "turno";
  if (!slotsOf(d.kind).includes(s)) return d.kind === "arrival" ? "chegada" : d.kind === "departure" ? "partida" : "turno";
  if (d.items.some((i) => i.slot === s)) return "ocupado";
  if (ACTIVE.includes(s) && d.items.filter((i) => ACTIVE.includes(i.slot)).length >= RULES.maxActivePerDay) return "cheio";
  if (a.scuba && hoursToFlight(d.index, s, lastDay) < RULES.noFlyHoursAfterScuba) return "voo";
  if (a.scuba && RULES.oneScubaPerDay && d.items.some((i) => act(i.id).scuba)) return "cilindro";
  if (a.effort && d.items.some((i) => act(i.id).effort)) return "esforco";
  return null;
}

const WHY: Record<string, string> = {
  voo: "fica perto demais do voo de volta para um mergulho com cilindro",
  cilindro: "já tem um mergulho com cilindro nesse dia",
  esforco: "já tem uma atividade puxada nesse dia",
  cheio: "o dia já está cheio",
  ocupado: "o turno já está ocupado",
  chegada: "é o dia da chegada",
  partida: "é o dia da volta",
  turno: "a atividade não acontece nesse turno",
};

/* Ordem de encaixe: primeiro o que tem menos liberdade. */
function order(ids: string[]) {
  const w = (a: Activity) => (a.scuba ? 0 : a.slots.length === 1 && ACTIVE.includes(a.slots[0]) ? 1 : a.effort ? 2 : ACTIVE.some((s) => a.slots.includes(s)) ? 3 : 4);
  return [...ids].sort((x, y) => w(act(x)) - w(act(y)) || ACTIVITIES.indexOf(act(x)) - ACTIVITIES.indexOf(act(y)));
}

export function planIsland(input: Journey): Plan {
  const j = sanitizeJourney(input);
  const last = j.nights;
  const days: Day[] = Array.from({ length: last + 1 }, (_, i) => ({
    index: i, kind: i === 0 ? "arrival" : i === last ? "departure" : "middle",
    date: j.arrive ? addDays(j.arrive, i) : "", items: [],
  }));
  const unplaced: string[] = [];
  const notices: string[] = [];
  const active = (d: Day) => d.items.filter((i) => ACTIVE.includes(i.slot)).length;
  // o dia da chegada é o último a receber atividade de manhã ou tarde
  const load = (d: Day) => active(d) + (d.kind === "arrival" ? 1.5 : 0);

  for (const id of order(Object.keys(j.picks))) {
    const a = act(id);
    const pinned = j.pin[id];
    const rest = days.filter((d) => d.index !== pinned).sort((x, y) => load(x) + x.items.length * 0.1 - (load(y) + y.items.length * 0.1) || x.index - y.index);
    const candidates = pinned === undefined ? rest : [days[pinned], ...rest];
    let done = false, reason = "";
    for (const d of candidates) {
      for (const s of a.slots) {
        const b = blocked(a, d, s, last);
        if (!b) { d.items.push({ id, slot: s, people: j.picks[id] }); done = true; break; }
        if (d.index === pinned && (!reason || b === "voo" || reason === "turno") && reason !== "voo") reason = b;
      }
      if (done) {
        if (pinned !== undefined && d.index !== pinned) notices.push(`${a.name} não coube no dia ${pinned + 1}: ${WHY[reason] ?? "sem espaço"}. Ficou no dia ${d.index + 1}.`);
        break;
      }
    }
    if (!done) unplaced.push(id);
  }
  for (const d of days) d.items.sort((x, y) => SLOT_ORDER.indexOf(x.slot) - SLOT_ORDER.indexOf(y.slot));

  const warnings: string[] = [];
  if (unplaced.length) warnings.push(`Não coube tudo: ${unplaced.map((u) => act(u).name).join(", ")}. Aumente a estadia ou tire uma atividade.`);
  if (Object.keys(j.picks).some((id) => act(id).scuba))
    warnings.push(`Mergulho com cilindro fica a pelo menos ${RULES.noFlyHoursAfterScuba} h do voo de volta. A operadora de mergulho confirma o intervalo.`);
  if (j.people > LIMITS.people.bigGroup) warnings.push("Grupos grandes podem precisar de mais de uma saída por atividade.");
  return { days, unplaced, warnings, notices };
}

/* Para onde a atividade pode ir a partir do dia atual (-1 ou +1). null = não há dia válido nessa direção. */
export function nextDayFor(input: Journey, plan: Plan, id: string, dir: -1 | 1): number | null {
  const j = sanitizeJourney(input);
  const cur = plan.days.find((d) => d.items.some((i) => i.id === id));
  if (!cur) return null;
  const a = act(id);
  for (let k = cur.index + dir; k >= 0 && k <= j.nights; k += dir) {
    const d = { ...plan.days[k], items: plan.days[k].items.filter((i) => i.id !== id) };
    if (a.slots.some((s) => !blocked(a, d, s, j.nights))) return k;
  }
  return null;
}

/* ---------- valores demonstrativos ---------- */

export type IslandLine = { id: string; label: string; people: number; unit: string; total: number };
export type IslandQuote = { lines: IslandLine[]; experiences: number; curation: number; supply: number; total: number; perPerson: number };

const brlPlain = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);

export function priceOf(id: string, people: number) {
  const p = PRICES[id];
  if (!p) return 0;
  return p.unit === "person" ? p.value * people : p.value * Math.ceil(people / p.capacity);
}

export function quoteIsland(input: Journey, plan = planIsland(input), supply = 0): IslandQuote {
  const j = sanitizeJourney(input);
  const lines: IslandLine[] = [];
  for (const d of plan.days)
    for (const it of d.items) {
      const p = PRICES[it.id];
      const unit = p.unit === "person" ? `${brlPlain(p.value)} por pessoa` : `${brlPlain(p.value)} por grupo de até ${p.capacity}`;
      lines.push({ id: it.id, label: act(it.id).name, people: it.people, unit, total: priceOf(it.id, it.people) });
    }
  const experiences = lines.reduce((s, l) => s + l.total, 0);
  const curation = Math.round(experiences * CURATION_RATE);
  const total = experiences + curation + Math.max(0, supply);
  return { lines, experiences, curation, supply: Math.max(0, supply), total, perPerson: Math.ceil(total / j.people) };
}

/* ---------- link compartilhado: #j=<estado> ---------- */

export function encodeJourney(input: Journey): string {
  const j = sanitizeJourney(input);
  const kv = (o: Record<string, number>) => Object.entries(o).map(([k, n]) => `${k}.${n}`).join("_") || "0";
  return [j.arrive || "0", j.arrive ? "0" : j.nights, j.arrive ? dayDiff(j.arrive, j.leave) : 0, j.people, j.party, j.prefs.join("_") || "0", kv(j.picks), kv(j.pin)].join("~");
}

export function decodeJourney(s: string): Journey | null {
  const p = s.split("~");
  if (p.length !== 8) return null;
  const kv = (t: string) => Object.fromEntries(t === "0" ? [] : t.split("_").map((x) => { const i = x.lastIndexOf("."); return [x.slice(0, i), Number(x.slice(i + 1))]; }));
  const arrive = p[0] === "0" ? "" : p[0];
  const nights = arrive ? Number(p[2]) : Number(p[1]);
  if (!Number.isFinite(nights) || !Number.isFinite(Number(p[3]))) return null;
  return sanitizeJourney({
    arrive, leave: arrive && isDate(arrive) ? addDays(arrive, clamp(nights, LIMITS.nights.min, LIMITS.nights.max)) : "", nights,
    people: Number(p[3]), party: p[4] as PartyId, prefs: (p[5] === "0" ? [] : p[5].split("_")) as PrefId[],
    picks: kv(p[6]), pin: kv(p[7]),
  });
}

/* ---------- resumo em texto ---------- */

export function dayTitle(d: Day) {
  const base = `Dia ${String(d.index + 1).padStart(2, "0")}`;
  if (!d.date) return base;
  const f = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(d.date + "T12:00:00Z"));
  return `${base} · ${f.replace(/\./g, "")}`;
}

export function journeyText(input: Journey, plan: Plan, q: IslandQuote): string {
  const j = sanitizeJourney(input);
  return [
    "DAYOFF · Noronha Edition",
    `Minha jornada: ${j.nights + 1} dias, ${j.people} ${j.people === 1 ? "viajante" : "viajantes"} (${PARTIES.find((p) => p.id === j.party)!.name.toLowerCase()})`,
    "",
    ...plan.days.flatMap((d) => (d.items.length ? [`${dayTitle(d)}: ${d.items.map((i) => `${act(i.id).name} (${SLOT_NAMES[i.slot].toLowerCase()}, ${i.people})`).join("; ")}`] : [])),
    "",
    `Experiências: ${brlPlain(q.experiences)} · Curadoria DAYOFF: ${brlPlain(q.curation)}${q.supply ? ` · Island Supply: ${brlPlain(q.supply)}` : ""}`,
    `Estimativa total: ${brlPlain(q.total)} (${brlPlain(q.perPerson)} por pessoa)`,
    "Roteiro e valores ilustrativos. Não é reserva, cotação nem confirmação de disponibilidade. Projeto conceitual da AERA.",
  ].join("\n");
}
