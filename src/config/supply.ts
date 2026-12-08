/* DAYOFF SUPPLY · SUMMER DROP · DROP 001 (Rio & Angra)
   Coleção conceitual. Preços demonstrativos. Sem checkout.
   `image: null` = foto de produto ainda não produzida (vira cartaz tipográfico).
   Cada peça lista só a cor que tem foto. Novas cores entram quando forem fotografadas. */

import { ISLAND_KIT, ISLAND_PRODUCTS } from "./noronha/supply";

export type Variant = { id: string; name: string; hex: string };
export type Product = {
  sku: string;
  index: string;
  name: string;
  kind: string;
  line: string;
  price: number;
  image: string | null;
  alt: string | null;
  variants: Variant[];
  tile: "sunburn" | "ocean" | "acid" | "midnight";
  drop?: string; // rótulo da coleção no painel (padrão: DROP 001)
  season?: string; // rótulo do cartaz sem foto (padrão: Summer drop)
  sizes?: string[]; // tamanhos (a sacola guarda "cor:tamanho"); só quando confirmados
  detail?: string; // observação no painel da peça
  fit?: "cover" | "contain"; // packshot de estúdio: contain, sem cortar
  bg?: string; // fundo do quadro do packshot (o mesmo do estúdio)
  imageM?: string | null; // versão leve para grade e celular
  colorway?: string; // nome da combinação de cores da foto
  category?: string; // filtro da vitrine
  gallery?: string[]; // composição (kit)
};

const SUNBURN = { id: "sunburn", name: "Sunburn", hex: "#FF4D00" };
const SALT = { id: "salt", name: "Salt", hex: "#F5F2E9" };
const MIDNIGHT = { id: "midnight", name: "Midnight", hex: "#111111" };

export const DROP = { season: "SUMMER DROP", name: "DROP 001" };

export const PRODUCTS: Product[] = [
  { sku: "off-tee", index: "001", name: "OFF Tee", kind: "Camiseta oversized", line: "Algodão pesado. O switch nas costas.", price: 240, image: "p_tee", alt: null, variants: [SALT], tile: "sunburn" },
  { sku: "ocean-towel", index: "002", name: "Ocean Towel", kind: "Toalha premium", line: "Dois metros e vinte. Uma linha laranja.", price: 320, image: "p_toalha", alt: "sup_toalha", variants: [SALT], tile: "sunburn" },
  { sku: "escape-bag", index: "003", name: "Escape Bag", kind: "Bolsa de praia", line: "Lona crua, fundo laranja. Cabe o dia.", price: 390, image: "p_bag", alt: "sup_bag", variants: [SALT], tile: "midnight" },
  { sku: "off-shades", index: "004", name: "OFF Shades", kind: "Óculos", line: "Acetato preto. Para olhar o sol de frente.", price: 480, image: "p_shades", alt: "sup_shades", variants: [MIDNIGHT], tile: "midnight" },
  { sku: "day-cap", index: "005", name: "Day Cap", kind: "Boné", line: "Aba curta, sarja lavada, bordado pequeno.", price: 180, image: "p_cap", alt: null, variants: [SALT], tile: "ocean" },
  { sku: "dry-bag", index: "006", name: "Ocean Dry Bag", kind: "Bolsa impermeável", line: "Fecha, enrola e pula junto.", price: 290, image: "p_drybag", alt: "sup_drybag", variants: [SUNBURN], tile: "acid" },
  { sku: "bottle", index: "007", name: "Garrafa térmica", kind: "Aço, 600 ml", line: "Gelada até o pôr do sol.", price: 210, image: "p_garrafa", alt: null, variants: [SALT], tile: "acid" },
  { sku: "necessaire", index: "008", name: "Necessaire", kind: "Lona encerada", line: "Protetor, chave e o que mais não pode molhar.", price: 160, image: "p_necessaire", alt: null, variants: [SALT], tile: "ocean" },
  { sku: "experience-kit", index: "009", name: "Experience Kit", kind: "Toalha, bolsa, boné e pulseira", line: "O dia inteiro numa bolsa só.", price: 890, image: "sup_kit", alt: "cm07_mesa", variants: [SALT], tile: "sunburn" },
];

/* Uma sacola só para o site inteiro: SUMMER DROP (Rio e Angra) + ISLAND DROP (Noronha). */
/* A sacola guarda a variante como "cor" ou "cor:tamanho". */
export function variantLabel(p: Product, variant: string) {
  const [color, size] = variant.split(":");
  const v = p.variants.find((x) => x.id === color);
  return [v?.name, size].filter(Boolean).join(" · ");
}

export const productBySku = (sku: string) => [...PRODUCTS, ...ISLAND_PRODUCTS, ISLAND_KIT].find((p) => p.sku === sku);
