/* DAYOFF SUPPLY · ISLAND DROP (Noronha Edition) · MADE FOR THE ESCAPE
   Coleção conceitual de nove peças. Preços demonstrativos. Sem checkout.
   Fotos de produto individuais ainda não existem: `image: null` vira cartaz
   tipográfico identificado como "Foto em produção" (nada de mockup).
   `alt` = foto de campanha em que a peça aparece em uso, quando existe.
   Prompts para as fotos de produto: DAYOFF_NORONHA/06_DIGITAL_EXPERIENCE/ASSETS/ISLAND_DROP_PROMPTS.md */
import type { Product } from "../supply";

const ACID = { id: "acid", name: "Acid Sun", hex: "#DFFF36" };
const OCEAN = { id: "ocean", name: "Ocean Blue", hex: "#003BFF" };
const SALT = { id: "salt", name: "Salt", hex: "#F5F2E9" };
const MIDNIGHT = { id: "midnight", name: "Midnight", hex: "#111111" };
const N = (id: string) => `/media/noronha/img/${id}.webp`;
const WEAR = ["P", "M", "G", "GG"];

export const ISLAND_DROP = { season: "ISLAND DROP", name: "MADE FOR THE ESCAPE" };

const base = { drop: "ISLAND DROP", season: "Island drop", image: null } as const;

export const ISLAND_PRODUCTS: Product[] = [
  { ...base, sku: "wild-tee", index: "01", name: "Wild Tee", kind: "Camiseta oversized", line: "Algodão pesado. O logo fica atrás, onde ninguém procura.", detail: "Algodão 240 g, gola alta, estampa nas costas.", price: 260, alt: N("n17"), variants: [SALT, MIDNIGHT], sizes: WEAR, tile: "midnight" },
  { ...base, sku: "ocean-skin", index: "02", name: "Ocean Skin", kind: "Rash guard técnico", line: "O sol de Noronha não perdoa. Ela também não.", detail: "Lycra com proteção UV, manga longa, costura plana.", price: 340, alt: N("n11"), variants: [ACID, OCEAN], sizes: WEAR, tile: "ocean" },
  { ...base, sku: "island-shorts", index: "03", name: "Island Shorts", kind: "Bermuda outdoor", line: "Da trilha para a água sem trocar de roupa.", detail: "Ripstop de secagem rápida, bolso com zíper.", price: 290, alt: N("n22"), variants: [ACID, MIDNIGHT], sizes: WEAR, tile: "acid" },
  { ...base, sku: "explorer-cap", index: "04", name: "Explorer Cap", kind: "Boné técnico", line: "Dobra no bolso, abre no mirante.", detail: "Nylon leve, fecho Acid, OFF bordado atrás.", price: 190, alt: N("n27"), variants: [MIDNIGHT, ACID], tile: "midnight" },
  { ...base, sku: "deep-mask", index: "05", name: "Deep Mask", kind: "Máscara de mergulho", line: "Tira Acid para você achar no fundo da bolsa.", detail: "Vidro temperado, saia de silicone, tira ajustável.", price: 420, alt: N("n08"), variants: [MIDNIGHT], tile: "acid" },
  { ...base, sku: "wild-bag", index: "06", name: "Wild Bag", kind: "Dry bag impermeável, 20 L", line: "Vinte litros secos dentro, o mar inteiro fora.", detail: "Lona soldada, fecho de enrolar, alças de mochila.", price: 380, alt: N("n28"), variants: [MIDNIGHT, ACID], tile: "midnight" },
  { ...base, sku: "island-bottle", index: "07", name: "Island Bottle", kind: "Garrafa térmica, 750 ml", line: "Gelada até o último mirante.", detail: "Aço inox de parede dupla, tampa com alça.", price: 230, alt: null, variants: [MIDNIGHT, SALT], tile: "ocean" },
  { ...base, sku: "trail-kit", index: "08", name: "Trail Kit", kind: "Kit de acessórios", line: "O pequeno que faz falta quando não está lá.", detail: "Estojo, mosquetão, cordão e bolsa estanque de celular.", price: 210, alt: N("n18"), variants: [SALT], tile: "acid" },
  { ...base, sku: "island-towel", index: "09", name: "Ocean Towel", kind: "Toalha premium", line: "Seca rápido. Volta para a areia no dia seguinte.", detail: "Algodão de trama aberta, 100 × 180 cm.", price: 310, alt: N("n20"), variants: [SALT, OCEAN], tile: "ocean" },
];

/* Island Experience Kit: uma escolha só no builder (etapa 05). */
export const ISLAND_KIT: Product = {
  ...base, sku: "island-kit", index: "KIT", name: "Island Experience Kit", kind: "Wild Bag, Explorer Cap, Island Bottle e Ocean Towel",
  line: "A ilha inteira numa bolsa só.", detail: "Quatro peças da coleção, entregues na chegada.", price: 990, alt: N("n18"), variants: [MIDNIGHT], tile: "acid",
};
