/* DAYOFF SUPPLY · ISLAND DROP (Noronha Edition)
   Coleção conceitual. Preços demonstrativos. Sem checkout.
   As fotos de produto individuais (I01 a I08) ainda não foram produzidas:
   `image: null` vira cartaz tipográfico identificado como "Foto em produção". */
import type { Product } from "../supply";

const ACID = { id: "acid", name: "Acid Sun", hex: "#DFFF36" };
const OCEAN = { id: "ocean", name: "Ocean Blue", hex: "#003BFF" };
const SALT = { id: "salt", name: "Salt", hex: "#F5F2E9" };
const MIDNIGHT = { id: "midnight", name: "Midnight", hex: "#111111" };

export const ISLAND_DROP = { season: "ISLAND DROP", name: "NORONHA EDITION" };

const base = { drop: "ISLAND DROP", season: "Island drop", alt: null, image: null } as const;

export const ISLAND_PRODUCTS: Product[] = [
  { ...base, sku: "wild-tee", index: "I01", name: "Wild Tee", kind: "Camiseta pesada", line: "Algodão pesado. O logo fica atrás, onde ninguém procura.", price: 260, variants: [SALT], tile: "midnight" },
  { ...base, sku: "ocean-skin", index: "I02", name: "Ocean Skin", kind: "Lycra UV manga longa", line: "Sol de Noronha não perdoa. Ela também não.", price: 340, variants: [OCEAN], tile: "ocean" },
  { ...base, sku: "island-shorts", index: "I03", name: "Island Shorts", kind: "Short ripstop", line: "Da trilha para a água sem trocar de roupa.", price: 290, variants: [ACID], tile: "acid" },
  { ...base, sku: "explorer-cap", index: "I04", name: "Explorer Cap", kind: "Boné de nylon", line: "Dobra no bolso, abre no mirante.", price: 190, variants: [MIDNIGHT], tile: "midnight" },
  { ...base, sku: "deep-mask", index: "I05", name: "Deep Mask", kind: "Máscara de mergulho", line: "Tira amarela para você achar no fundo da bolsa.", price: 420, variants: [MIDNIGHT], tile: "acid" },
  { ...base, sku: "wild-bag", index: "I06", name: "Wild Bag", kind: "Bolsa estanque 20 L", line: "Vinte litros secos dentro, o mar inteiro fora.", price: 380, variants: [MIDNIGHT], tile: "midnight" },
  { ...base, sku: "island-bottle", index: "I07", name: "Island Bottle", kind: "Garrafa térmica 750 ml", line: "Gelada até o último mirante.", price: 230, variants: [MIDNIGHT], tile: "ocean" },
  { ...base, sku: "trail-kit", index: "I08", name: "Trail Kit", kind: "Estojo de trilha", line: "O pequeno que faz falta quando não está lá.", price: 210, variants: [SALT], tile: "acid" },
];
