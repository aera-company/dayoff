// uso: npm test  (node --import ./tools/ts-resolve.mjs tools/quote.test.ts)
import assert from "node:assert/strict";
import { BASE_PRICE, DJ, DRINKS, FOOD, GUESTS, GUEST_KITS, OCCASIONS, SERVICES, TOYS } from "../src/config/pricing.ts";
import { PRODUCTS } from "../src/config/supply.ts";
import { computeQuote, decodeConfig, DEFAULT_CONFIG, encodeConfig, type Config } from "../src/lib/quote.ts";

const f = (id: string) => FOOD.find((x) => x.id === id)!.perGuest;
const d = (id: string) => DRINKS.find((x) => x.id === id)!.perGuest;
let n = 0;
const t = (name: string, fn: () => void) => { fn(); n++; console.log("ok ·", name); };

t("padrão: só o valor base", () => {
  const q = computeQuote(DEFAULT_CONFIG);
  assert.equal(q.total, BASE_PRICE.rio["6h"]);
  assert.equal(q.extras, 0);
  assert.equal(q.lines.length, 1);
  assert.equal(q.perGuest, Math.round(q.total / GUESTS.default));
});

t("base muda com destino e duração", () => {
  for (const dest of ["rio", "angra"] as const)
    for (const dur of ["4h", "6h", "8h"] as const)
      assert.equal(computeQuote({ ...DEFAULT_CONFIG, destination: dest, duration: dur }).base, BASE_PRICE[dest][dur]);
});

t("brinquedos por quantidade", () => {
  const q = computeQuote({ ...DEFAULT_CONFIG, jet: 2, seabob: 1, pool: true, inflatables: true });
  assert.equal(q.extras, 2 * TOYS.jet.price + TOYS.seabob.price + TOYS.pool.price + TOYS.inflatables.price);
});

t("gastronomia e bebidas por pessoa", () => {
  const q = computeQuote({ ...DEFAULT_CONFIG, guests: 9, food: "seafood", drinks: "bar" });
  assert.equal(q.extras, 9 * f("seafood") + 9 * d("bar"));
  assert.equal(q.lines.find((l) => l.group === "food")!.qty, 9);
});

t("mudar convidados recalcula tudo que é por pessoa", () => {
  const c: Config = { ...DEFAULT_CONFIG, food: "chef", drinks: "premium", guestKit: "full" };
  const per = f("chef") + d("premium") + GUEST_KITS.find((k) => k.id === "full")!.perGuest;
  for (const g of [2, 5, 12]) assert.equal(computeQuote({ ...c, guests: g }).extras, g * per);
});

t("celebração, DJ e serviços", () => {
  const q = computeQuote({ ...DEFAULT_CONFIG, occasion: "birthday", dj: true, hospitality: true, media: true });
  assert.equal(q.extras, OCCASIONS.find((o) => o.id === "birthday")!.price + DJ.price + SERVICES.hospitality.price + SERVICES.media.price);
});

t("sacola da Supply entra no total", () => {
  const tee = PRODUCTS[0], towel = PRODUCTS[1];
  const q = computeQuote(DEFAULT_CONFIG, [{ sku: tee.sku, variant: tee.variants[0].id, qty: 3 }, { sku: towel.sku, variant: towel.variants[0].id, qty: 1 }, { sku: "nao-existe", variant: "x", qty: 5 }]);
  assert.equal(q.extras, 3 * tee.price + towel.price);
});

t("limites: convidados e quantidades são travados", () => {
  const q = computeQuote({ ...DEFAULT_CONFIG, guests: 99, jet: 7, seabob: -3, food: "lunch" });
  assert.equal(q.guests, GUESTS.max);
  assert.equal(q.extras, TOYS.jet.max * TOYS.jet.price + GUESTS.max * f("lunch"));
  assert.equal(computeQuote({ ...DEFAULT_CONFIG, guests: 0 }).guests, GUESTS.min);
  assert.equal(computeQuote({ ...DEFAULT_CONFIG, guests: NaN }).guests, GUESTS.min);
});

t("total = soma das linhas; por convidado = total / convidados", () => {
  const c: Config = { destination: "angra", date: "2027-01-16", duration: "8h", guests: 7, jet: 1, seabob: 2, pool: true, inflatables: false, food: "bbq", drinks: "soft", hospitality: true, media: false, occasion: "sunset", dj: true, guestKit: "essential" };
  const q = computeQuote(c);
  assert.equal(q.total, q.lines.reduce((s, l) => s + l.total, 0));
  assert.equal(q.total, q.base + q.extras);
  assert.equal(q.perGuest, Math.round(q.total / 7));
  const manual = 13900 + 1800 + 2400 + 1500 + 7 * 260 + 7 * 60 + 900 + 800 + 2500 + 7 * 190;
  assert.equal(q.total, manual);
});

t("link de compartilhamento vai e volta", () => {
  const c: Config = { destination: "angra", date: "2027-02-06", duration: "4h", guests: 10, jet: 2, seabob: 2, pool: true, inflatables: true, food: "chef", drinks: "premium", hospitality: true, media: true, occasion: "celebration", dj: true, guestKit: "full" };
  assert.deepEqual(decodeConfig(encodeConfig(c)), c);
  assert.deepEqual(decodeConfig(encodeConfig(DEFAULT_CONFIG)), DEFAULT_CONFIG);
  assert.equal(decodeConfig("lixo"), null);
  assert.equal(decodeConfig("x~0~9h~50~9~9~1~1~x~x~1~1~x~1~x")!.guests, GUESTS.max);
});

console.log(`\n${n} testes passaram`);
