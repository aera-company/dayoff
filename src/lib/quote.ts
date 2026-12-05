/* Cálculo do orçamento. Função pura: recebe o estado e devolve as linhas e
   os totais. Preços e regras vêm de src/config. Testes em tools/quote.test.ts. */
import {
  BASE_PRICE, BOAT, DESTINATIONS, DJ, DRINKS, DURATIONS, FOOD, GUESTS, GUEST_KITS, OCCASIONS,
  SERVICES, TOYS,
  type DestinationId, type DrinksId, type DurationId, type FoodId, type GuestKitId, type OccasionId,
} from "../config/pricing";
import { productBySku } from "../config/supply";

export type BagItem = { sku: string; variant: string; qty: number };

export type Config = {
  destination: DestinationId;
  date: string; // AAAA-MM-DD ou ""
  duration: DurationId;
  guests: number;
  jet: number;
  seabob: number;
  pool: boolean;
  inflatables: boolean;
  food: FoodId;
  drinks: DrinksId;
  hospitality: boolean;
  media: boolean;
  occasion: OccasionId;
  dj: boolean;
  guestKit: GuestKitId;
};

export const DEFAULT_CONFIG: Config = {
  destination: "rio",
  date: "",
  duration: "6h",
  guests: GUESTS.default,
  jet: 0,
  seabob: 0,
  pool: false,
  inflatables: false,
  food: "none",
  drinks: "none",
  hospitality: false,
  media: false,
  occasion: "private",
  dj: false,
  guestKit: "none",
};

export type Group = "base" | "playground" | "food" | "drinks" | "celebration" | "supply";
export type Line = { group: Group; label: string; detail: string; qty: number; unit: number; total: number };
export type Quote = {
  lines: Line[];
  base: number;
  extras: number;
  total: number;
  perGuest: number;
  guests: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(Number.isFinite(n) ? n : lo)));

/** Garante que o estado respeita os limites da configuração. */
export function sanitize(c: Config): Config {
  return {
    ...c,
    guests: clamp(c.guests, GUESTS.min, GUESTS.max),
    jet: clamp(c.jet, 0, TOYS.jet.max),
    seabob: clamp(c.seabob, 0, TOYS.seabob.max),
  };
}

export function computeQuote(input: Config, bag: BagItem[] = []): Quote {
  const c = sanitize(input);
  const lines: Line[] = [];
  const add = (group: Group, label: string, detail: string, qty: number, unit: number) => {
    if (qty <= 0) return;
    lines.push({ group, label, detail, qty, unit, total: qty * unit });
  };

  const dest = DESTINATIONS.find((d) => d.id === c.destination)!;
  const dur = DURATIONS.find((d) => d.id === c.duration)!;
  const base = BASE_PRICE[c.destination][c.duration];
  lines.push({ group: "base", label: BOAT.name, detail: `${dest.name} · ${dur.name}, ${dur.hours} h`, qty: 1, unit: base, total: base });

  add("playground", TOYS.jet.name, TOYS.jet.unit, c.jet, TOYS.jet.price);
  add("playground", TOYS.seabob.name, TOYS.seabob.unit, c.seabob, TOYS.seabob.price);
  add("playground", TOYS.pool.name, TOYS.pool.unit, c.pool ? 1 : 0, TOYS.pool.price);
  add("playground", TOYS.inflatables.name, TOYS.inflatables.unit, c.inflatables ? 1 : 0, TOYS.inflatables.price);

  const food = FOOD.find((f) => f.id === c.food)!;
  if (food.perGuest > 0) add("food", food.name, "por pessoa", c.guests, food.perGuest);

  const drinks = DRINKS.find((d) => d.id === c.drinks)!;
  if (drinks.perGuest > 0) add("drinks", drinks.name, "por pessoa", c.guests, drinks.perGuest);
  add("drinks", SERVICES.hospitality.name, "serviço", c.hospitality ? 1 : 0, SERVICES.hospitality.price);
  add("drinks", SERVICES.media.name, "serviço", c.media ? 1 : 0, SERVICES.media.price);

  const occ = OCCASIONS.find((o) => o.id === c.occasion)!;
  if (occ.price > 0) add("celebration", occ.name, "produção", 1, occ.price);
  add("celebration", DJ.name, "sessão", c.dj ? 1 : 0, DJ.price);

  const kit = GUEST_KITS.find((k) => k.id === c.guestKit)!;
  if (kit.perGuest > 0) add("supply", kit.name, "por convidado", c.guests, kit.perGuest);
  for (const item of bag) {
    const p = productBySku(item.sku);
    if (!p) continue;
    const v = p.variants.find((x) => x.id === item.variant);
    add("supply", p.name, v ? v.name : "", clamp(item.qty, 0, 99), p.price);
  }

  const total = lines.reduce((s, l) => s + l.total, 0);
  return { lines, base, extras: total - base, total, perGuest: Math.round(total / c.guests), guests: c.guests };
}

export const brl = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);

export function formatDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "Data a definir";
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(y, m - 1, d));
}

/** Texto do orçamento para copiar, compartilhar ou enviar por WhatsApp. */
export function quoteText(c: Config, q: Quote): string {
  const out = ["MEU DAYOFF", `${formatDate(c.date)} · ${q.guests} convidados`, ""];
  for (const l of q.lines) {
    const qty = l.qty > 1 ? `${l.qty} × ` : "";
    out.push(`${qty}${l.label}${l.detail ? ` (${l.detail})` : ""}: ${brl(l.total)}`);
  }
  out.push("", `Total estimado: ${brl(q.total)}`, `Por convidado: ${brl(q.perGuest)}`, "", "Valores demonstrativos. Projeto conceitual, sem reserva real.");
  return out.join("\n");
}

/** Estado compacto para o link de compartilhamento (sem dado pessoal). */
export function encodeConfig(c: Config): string {
  return [c.destination, c.date || "0", c.duration, c.guests, c.jet, c.seabob, +c.pool, +c.inflatables, c.food, c.drinks, +c.hospitality, +c.media, c.occasion, +c.dj, c.guestKit].join("~");
}
export function decodeConfig(s: string): Config | null {
  const p = s.split("~");
  if (p.length !== 15) return null;
  const pick = <T extends string>(v: string, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
  const D = DEFAULT_CONFIG;
  return sanitize({
    destination: pick(p[0], DESTINATIONS.map((x) => x.id), D.destination),
    date: /^\d{4}-\d{2}-\d{2}$/.test(p[1]) ? p[1] : "",
    duration: pick(p[2], DURATIONS.map((x) => x.id), D.duration),
    guests: Number(p[3]), jet: Number(p[4]), seabob: Number(p[5]),
    pool: p[6] === "1", inflatables: p[7] === "1",
    food: pick(p[8], FOOD.map((x) => x.id), D.food),
    drinks: pick(p[9], DRINKS.map((x) => x.id), D.drinks),
    hospitality: p[10] === "1", media: p[11] === "1",
    occasion: pick(p[12], OCCASIONS.map((x) => x.id), D.occasion),
    dj: p[13] === "1",
    guestKit: pick(p[14], GUEST_KITS.map((x) => x.id), D.guestKit),
  });
}
