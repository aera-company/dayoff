// uso: npm test  (node --import ./tools/ts-resolve.mjs tools/island.test.ts)
import assert from "node:assert/strict";
import { CURATION_RATE, DEEP_BLUE_PRICES, PRICES } from "../src/config/noronha/pricing.ts";
import {
  DEFAULT_JOURNEY, decodeJourney, encodeJourney, planIsland, quoteIsland, sanitizeJourney, type Journey,
} from "../src/lib/island.ts";

let n = 0;
const t = (name: string, fn: () => void) => { fn(); n++; console.log("ok ·", name); };
const J = (patch: Partial<Omit<Journey, "picks">> & { picks?: Partial<Journey["picks"]> }): Journey =>
  sanitizeJourney({ ...DEFAULT_JOURNEY, ...patch, picks: { ...DEFAULT_JOURNEY.picks, ...(patch.picks ?? {}) } } as Journey);

t("jornada padrão cabe e soma certo", () => {
  const j = J({});
  const plan = planIsland(j);
  assert.equal(plan.days.length, j.nights + 1);
  assert.equal(plan.overflow.length, 0);
  const q = quoteIsland(j, plan);
  const sub = DEEP_BLUE_PRICES.snorkel.value * 2 + (PRICES["ocean-flow"] as { value: number }).value * 2 + PRICES["golden-hours"].value;
  assert.equal(q.subtotal, sub);
  assert.equal(q.total, sub + Math.round(sub * CURATION_RATE));
});

t("cilindro nunca no último dia nem na tarde da véspera", () => {
  for (const nights of [2, 3, 4, 7]) {
    const plan = planIsland(J({ nights, dbMode: "credenciado", rhythm: "selvagem", picks: { "deep-blue": 3 } }));
    const total = plan.days.length;
    for (const d of plan.days) {
      if (d.index === total - 1) assert.ok(!Object.values(d.slots).includes("deep-blue"));
      if (d.index === total - 2) assert.notEqual(d.slots.afternoon, "deep-blue");
    }
  }
});

t("Ocean Flow sempre de manhã", () => {
  const plan = planIsland(J({ picks: { "ocean-flow": 2 } }));
  for (const d of plan.days)
    for (const [slot, id] of Object.entries(d.slots)) if (id === "ocean-flow") assert.equal(slot, "morning");
  assert.equal(plan.placed["ocean-flow"], 2);
});

t("ritmo Devagar com tudo em 2 noites avisa ilha cheia", () => {
  const plan = planIsland(J({
    nights: 2, rhythm: "devagar",
    picks: { "deep-blue": 2, "ocean-flow": 2, "water-ride": 2, "wild-trails": 2, "island-cruise": 1, "island-table": 2, "golden-hours": 2 },
  }));
  assert.ok(plan.overflow.length > 0);
  assert.ok(plan.warnings.some((w) => w.includes("ilha está cheia")));
});

t("preço por grupo não multiplica por pessoa", () => {
  const base = { picks: { "deep-blue": 0, "ocean-flow": 0, "golden-hours": 0, "wild-trails": 1 } };
  const a = quoteIsland(J({ ...base, people: 2 }));
  const b = quoteIsland(J({ ...base, people: 8 }));
  assert.equal(a.subtotal, PRICES["wild-trails"].value);
  assert.equal(b.subtotal, PRICES["wild-trails"].value);
});

t("grupo acima da capacidade do Island Cruise paga duas saídas", () => {
  const q = quoteIsland(J({ people: 12, picks: { "deep-blue": 0, "ocean-flow": 0, "golden-hours": 0, "island-cruise": 1 } }));
  assert.equal(q.subtotal, PRICES["island-cruise"].value * 2);
});

t("link: codificar e decodificar devolve o mesmo estado", () => {
  const j = J({ date: "2027-03-14", nights: 6, people: 5, rhythm: "selvagem", occasion: "amigos", dbMode: "batismo", picks: { "island-table": 3 } });
  assert.deepEqual(decodeJourney(encodeJourney(j)), j);
});

t("link inválido é saneado ou recusado sem quebrar", () => {
  assert.equal(decodeJourney("lixo"), null);
  const j = decodeJourney("abc~99~-4~xx~yy~zz~9~9~9~9~9~9~9")!;
  assert.equal(j.date, "");
  assert.equal(j.nights, 10);
  assert.equal(j.people, 1);
  assert.equal(j.rhythm, "equilibrado");
  assert.equal(j.picks["island-cruise"], 1);
});

t("curadoria só sobre as experiências", () => {
  const q = quoteIsland(J({ picks: { "island-table": 2 } }));
  assert.equal(q.curation, Math.round(q.subtotal * CURATION_RATE));
  assert.equal(q.total, q.subtotal + q.curation);
});

t("valor por pessoa arredonda para cima em reais inteiros", () => {
  const q = quoteIsland(J({ people: 3 }));
  assert.equal(q.perPerson, Math.ceil(q.total / 3));
  assert.ok(Number.isInteger(q.perPerson));
});

t("batismo limitado a uma vez", () => {
  const j = J({ dbMode: "batismo", picks: { "deep-blue": 3 } });
  assert.equal(j.picks["deep-blue"], 1);
});

console.log(`\n${n} testes do Island Builder passaram`);
