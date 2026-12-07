/* DAYOFF Noronha Edition · valores DEMONSTRATIVOS do Island Experience Builder.
   Ilustrativos e configuráveis. Não são preço de mercado, cotação nem tabela
   de parceiro. Hospedagem, voo, taxa de preservação e ingresso do parque não
   entram. Para ligar preços reais: trocar este arquivo por uma fonte externa
   com o mesmo formato (ver src/config/noronha/integrations.ts). */

export type Price =
  | { unit: "person"; value: number }
  | { unit: "group"; value: number; capacity: number };

export const PRICES: Record<string, Price> = {
  autonomo: { unit: "person", value: 590 },
  batismo: { unit: "person", value: 690 },
  snorkel: { unit: "person", value: 280 },
  canoa: { unit: "person", value: 290 },
  bike: { unit: "person", value: 260 },
  barco: { unit: "person", value: 420 },
  "barco-privativo": { unit: "group", value: 3400, capacity: 10 },
  trilha: { unit: "group", value: 650, capacity: 8 },
  mirantes: { unit: "group", value: 480, capacity: 8 },
  ilha: { unit: "group", value: 900, capacity: 4 },
  foto: { unit: "group", value: 1400, capacity: 8 },
  sunset: { unit: "group", value: 600, capacity: 12 },
  almoco: { unit: "person", value: 220 },
  jantar: { unit: "person", value: 340 },
  "frutos-do-mar": { unit: "person", value: 390 },
  celebracao: { unit: "group", value: 1800, capacity: 12 },
  especial: { unit: "group", value: 2600, capacity: 8 },
};

/* Curadoria DAYOFF: montagem, conexão com operadores e acompanhamento. */
export const CURATION_RATE = 0.12;

export const LIMITS = {
  nights: { min: 2, max: 12, default: 4 },
  people: { min: 1, max: 12, default: 2, bigGroup: 8 },
};
