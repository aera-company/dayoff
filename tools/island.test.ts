// uso: npm test
import assert from "node:assert/strict";
import { CURATION_RATE, PRICES } from "../src/config/noronha/pricing.ts";
import { RULES } from "../src/config/noronha/rules.ts";
import { ACTIVITIES } from "../src/config/noronha/activities.ts";
import {
  DEFAULT_JOURNEY, decodeJourney, encodeJourney, hoursToFlight, nextDayFor, planIsland, quoteIsland, sanitizeJourney, type Journey,
} from "../src/lib/island.ts";

const J = (p: Partial<Journey> = {}): Journey => ({ ...DEFAULT_JOURNEY, picks: {}, pin: {}, ...p });
const dayOf = (j: Journey, id: string) => planIsland(j).days.find((d) => d.items.some((i) => i.id === id));
let n = 0;
const t = (name: string, fn: () => void) => { fn(); n++; console.log("ok", name); };

t("toda atividade tem preço e imagem", () => {
  for (const a of ACTIVITIES) { assert.ok(PRICES[a.id], a.id); assert.ok(a.image, a.id); }
});

t("participantes por atividade nunca passam dos viajantes", () => {
  const j = sanitizeJourney(J({ people: 3, picks: { canoa: 9, snorkel: 2, inventada: 4 } }));
  assert.equal(j.picks.canoa, 3); assert.equal(j.picks.snorkel, 2); assert.equal(j.picks.inventada, undefined);
});

t("datas definem a duração; saída antes da chegada é corrigida", () => {
  assert.equal(sanitizeJourney(J({ arrive: "2027-03-10", leave: "2027-03-15" })).nights, 5);
  const bad = sanitizeJourney(J({ arrive: "2027-03-10", leave: "2027-03-09" }));
  assert.equal(bad.nights, 2); assert.equal(bad.leave, "2027-03-12");
  assert.equal(sanitizeJourney(J({ arrive: "2027-03-10", leave: "", nights: 4 })).leave, "2027-03-14");
});

t("reduzir viajantes reduz participantes", () => {
  assert.equal(sanitizeJourney(J({ people: 2, picks: { jantar: 4 } })).picks.jantar, 2);
});

t("canoa só de manhã e nunca no dia da chegada", () => {
  const d = dayOf(J({ picks: { canoa: 2 } }), "canoa")!;
  assert.equal(d.items[0].slot, "morning"); assert.notEqual(d.kind, "arrival");
});

t("mergulho com cilindro respeita o intervalo antes do voo", () => {
  const j = J({ nights: 3, picks: { batismo: 2 }, pin: { batismo: 3 } });
  const p = planIsland(j);
  const d = p.days.find((x) => x.items.some((i) => i.id === "batismo"))!;
  assert.notEqual(d.kind, "departure");
  assert.ok(hoursToFlight(d.index, d.items[0].slot, 3) >= RULES.noFlyHoursAfterScuba);
  assert.ok(p.notices.length === 1 && /voo/.test(p.notices[0]));
  // véspera: manhã cabe (26 h), tarde não (21 h)
  assert.ok(hoursToFlight(2, "morning", 3) >= 24); assert.ok(hoursToFlight(2, "afternoon", 3) < 24);
});

t("a regra do voo é configurável", () => {
  const old = RULES.noFlyHoursAfterScuba;
  RULES.noFlyHoursAfterScuba = 48;
  const d = dayOf(J({ nights: 3, picks: { autonomo: 2 }, pin: { autonomo: 2 } }), "autonomo")!;
  assert.ok(d.index <= 1);
  RULES.noFlyHoursAfterScuba = old;
});

t("um cilindro por dia e nada de duas atividades puxadas juntas", () => {
  const p = planIsland(J({ nights: 4, picks: { autonomo: 2, batismo: 2, canoa: 2, trilha: 2 } }));
  for (const d of p.days) {
    assert.ok(d.items.filter((i) => ACTIVITIES.find((a) => a.id === i.id)!.scuba).length <= 1);
    assert.ok(d.items.filter((i) => ACTIVITIES.find((a) => a.id === i.id)!.effort).length <= 1);
  }
  assert.equal(p.unplaced.length, 0);
});

t("limite de atividades por dia e um item por turno", () => {
  const p = planIsland(J({ nights: 2, picks: { snorkel: 2, bike: 2, barco: 2, mirantes: 2, ilha: 2, trilha: 2, canoa: 2 } }));
  for (const d of p.days) {
    assert.ok(d.items.filter((i) => i.slot === "morning" || i.slot === "afternoon").length <= RULES.maxActivePerDay);
    assert.equal(new Set(d.items.map((i) => i.slot)).size, d.items.length);
  }
  assert.ok(p.unplaced.length > 0 && p.warnings.some((w) => /Não coube/.test(w)));
});

t("dia preferido é respeitado quando é válido", () => {
  assert.equal(dayOf(J({ picks: { bike: 2 }, pin: { bike: 3 } }), "bike")!.index, 3);
});

t("reorganizar: próximo dia válido, sem cair no dia da volta para a tarde", () => {
  const j = J({ nights: 3, picks: { almoco: 2 }, pin: { almoco: 2 } });
  const p = planIsland(j);
  assert.equal(nextDayFor(j, p, "almoco", 1), null);
  assert.equal(nextDayFor(j, p, "almoco", -1), 1);
});

t("valores: por pessoa, por grupo, curadoria, supply e por viajante", () => {
  const j = J({ people: 4, picks: { canoa: 3, "barco-privativo": 4, ilha: 4 } });
  const q = quoteIsland(j, planIsland(j), 500);
  const exp = 290 * 3 + 3400 + 900;
  assert.equal(q.experiences, exp);
  assert.equal(q.curation, Math.round(exp * CURATION_RATE));
  assert.equal(q.total, exp + q.curation + 500);
  assert.equal(q.perPerson, Math.ceil(q.total / 4));
  // grupo maior que a capacidade vira duas saídas
  assert.equal(quoteIsland(J({ people: 6, picks: { ilha: 6 } })).experiences, 1800);
});

t("tirar uma atividade atualiza o total; o que não coube não é cobrado", () => {
  const a = J({ picks: { snorkel: 2, jantar: 2 } });
  const b = J({ picks: { snorkel: 2 } });
  assert.equal(quoteIsland(a).experiences - quoteIsland(b).experiences, 680);
  const full = J({ nights: 2, picks: { snorkel: 2, bike: 2, barco: 2, mirantes: 2, ilha: 2, trilha: 2 } });
  const p = planIsland(full);
  assert.equal(quoteIsland(full, p).lines.length, p.days.reduce((s, d) => s + d.items.length, 0));
});

t("link compartilhado vai e volta", () => {
  const j = sanitizeJourney(J({ arrive: "2027-05-02", leave: "2027-05-07", people: 4, party: "amigos", prefs: ["agua", "mesa"], picks: { batismo: 2, "frutos-do-mar": 4, canoa: 4 }, pin: { canoa: 2 } }));
  assert.deepEqual(decodeJourney(encodeJourney(j)), j);
  const k = sanitizeJourney(J({ nights: 6, picks: { sunset: 2 } }));
  assert.deepEqual(decodeJourney(encodeJourney(k)), k);
  assert.equal(decodeJourney("lixo"), null);
});

console.log(`\n${n} testes da Noronha Edition passaram`);
