/* DAYOFF Noronha Edition · valores DEMONSTRATIVOS do Island Experience Builder.
   Ilustrativos e configuráveis. Não são preço de mercado nem cotação.
   Hospedagem, voo, taxa ambiental da ilha e ingresso do parque não entram. */
import type { DeepBlueMode, ExpId } from "./experiences";

export type Price =
  | { unit: "person"; value: number }
  | { unit: "group"; value: number; capacity: number };

export const PRICES: Record<Exclude<ExpId, "deep-blue">, Price> = {
  "ocean-flow": { unit: "person", value: 290 },
  "water-ride": { unit: "person", value: 260 },
  "wild-trails": { unit: "group", value: 650, capacity: 8 },
  "island-cruise": { unit: "group", value: 3400, capacity: 10 },
  "island-table": { unit: "person", value: 340 },
  "golden-hours": { unit: "group", value: 1200, capacity: 12 },
};

export const DEEP_BLUE_PRICES: Record<DeepBlueMode, Price> = {
  snorkel: { unit: "person", value: 280 },
  batismo: { unit: "person", value: 690 },
  credenciado: { unit: "person", value: 590 },
};

export const CURATION_RATE = 0.12;

export const LIMITS = {
  nights: { min: 2, max: 10, default: 4 },
  people: { min: 1, max: 12, default: 2, bigGroup: 8 },
};
