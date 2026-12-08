/* DAYOFF SUPPLY · ISLAND DROP (Noronha Edition) · MADE FOR THE ESCAPE
   Nove peças conceituais. Fotos: packshots de estúdio do asset pack
   DAYOFF_ISLAND_DROP_ASSET_PACK_V01 (imagens geradas, não são produto
   fabricado), retocadas por tools/build_island_drop_media.py para tirar
   ®/™ e alegações técnicas sem validação. Logotipo nas peças: provisório,
   gerado; troca quando chegar o vetor oficial.
   Regras do pack (03_INTEGRACAO/PENDENCIAS_QA.md): uma cor por peça (a da
   foto), sem tamanhos, materiais, medidas, capacidade, proteção UV,
   impermeabilidade ou desempenho térmico. Sem foto de uso: nenhuma das
   referências de lifestyle confere exatamente com o packshot ainda.
   Preços demonstrativos. Sem checkout. */
import type { Product } from "../supply";

const OCEAN = { id: "ocean", name: "Ocean Blue", hex: "#003BFF" };
const SALT = { id: "salt", name: "Salt", hex: "#F5F2E9" };
const MIDNIGHT = { id: "midnight", name: "Midnight", hex: "#111111" };
const SUNBURN = { id: "sunburn", name: "Sunburn", hex: "#FF4D00" };
const P = (sku: string) => `/media/supply/island/${sku}.webp`;
const PM = (sku: string) => `/media/supply/island/${sku}_m.webp`;

export const ISLAND_DROP = { season: "ISLAND DROP", name: "MADE FOR THE ESCAPE" };

export const ISLAND_CATEGORIES = [
  { id: "all", name: "Todas" },
  { id: "wear", name: "Vestir" },
  { id: "water", name: "Água" },
  { id: "carry", name: "Levar" },
] as const;

const base = { drop: "ISLAND DROP", season: "Island drop", alt: null, fit: "contain" } as const;
const pic = (sku: string, bg: string) => ({ image: P(sku), imageM: PM(sku), bg });

export const ISLAND_PRODUCTS: Product[] = [
  { ...base, ...pic("wild-tee", "#f2ece7"), sku: "wild-tee", index: "01", name: "Wild Tee", kind: "Camiseta oversized", category: "wear",
    line: "O Morro do Pico no peito, Noronha embaixo.", colorway: "Salt", variants: [SALT], price: 260, tile: "midnight" },
  { ...base, ...pic("ocean-skin", "#f2ede5"), sku: "ocean-skin", index: "02", name: "Ocean Skin", kind: "Rash guard de manga longa", category: "water",
    line: "Manga longa para o dia inteiro dentro e fora d'água.", colorway: "Ocean Blue / Midnight", variants: [OCEAN], price: 340, tile: "ocean" },
  { ...base, ...pic("island-shorts", "#f3efec"), sku: "island-shorts", index: "03", name: "Island Shorts", kind: "Bermuda técnica", category: "wear",
    line: "Da trilha para a água, cordão Acid.", colorway: "Midnight / Acid Sun", variants: [MIDNIGHT], price: 290, tile: "midnight" },
  { ...base, ...pic("explorer-cap", "#f2eae3"), sku: "explorer-cap", index: "04", name: "Explorer Cap", kind: "Boné técnico", category: "wear",
    line: "Aba curva, cor de fim de tarde.", colorway: "Sunburn", variants: [SUNBURN], price: 190, tile: "midnight" },
  { ...base, ...pic("deep-mask", "#f2eee9"), sku: "deep-mask", index: "05", name: "Deep Mask", kind: "Máscara de mergulho", category: "water",
    line: "Moldura Acid para achar no fundo da bolsa.", colorway: "Midnight / Acid Sun", variants: [MIDNIGHT], price: 420, tile: "acid",
    detail: "Peça conceitual, não certificada. Equipamento de mergulho é sempre orientado pela operadora." },
  { ...base, ...pic("wild-bag", "#f2ece5"), sku: "wild-bag", index: "06", name: "Wild Bag", kind: "Bolsa de praia / tote", category: "carry",
    line: "Toalha, máscara, protetor e o resto do dia.", colorway: "Ocean Blue / Midnight", variants: [OCEAN], price: 380, tile: "ocean" },
  { ...base, ...pic("island-bottle", "#f1ebe5"), sku: "island-bottle", index: "07", name: "Island Bottle", kind: "Garrafa térmica", category: "carry",
    line: "Vai na trilha, no barco e na mesa.", colorway: "Ocean Blue / Acid Sun", variants: [OCEAN], price: 230, tile: "ocean" },
  { ...base, ...pic("trail-kit", "#ece5e1"), sku: "trail-kit", index: "08", name: "Trail Kit", kind: "Pochete, bolsa compacta e mosquetão de acessórios", category: "carry",
    line: "O pequeno que faz falta quando não está lá.", colorway: "Midnight / Acid Sun", variants: [MIDNIGHT], price: 210, tile: "acid",
    detail: "O mosquetão serve para prender acessórios. Não é equipamento de escalada nem de segurança." },
  { ...base, ...pic("island-towel", "#ebe3da"), sku: "island-towel", index: "09", name: "Ocean Towel", kind: "Toalha de praia oversized", category: "water",
    line: "Para estender na areia depois do último mergulho.", colorway: "Ocean Blue / Acid Sun", variants: [OCEAN], price: 310, tile: "ocean" },
];

/* Island Experience Kit: uma escolha só no builder (etapa 05). A imagem é a
   composição dos quatro packshots, sem foto inventada do kit. */
export const ISLAND_KIT: Product = {
  ...base, image: null, imageM: null, bg: "#f2ece5", sku: "island-kit", index: "KIT", name: "Island Experience Kit",
  kind: "Wild Bag, Explorer Cap, Island Bottle e Ocean Towel", category: "carry",
  line: "Quatro peças da coleção, entregues na chegada.", colorway: "Coleção Island Drop", variants: [MIDNIGHT], price: 990, tile: "acid",
  gallery: ["wild-bag", "explorer-cap", "island-bottle", "island-towel"].map(PM),
};
