/* ============================================================
   DAYOFF · CONFIGURAÇÃO COMERCIAL DEMONSTRATIVA
   Todos os valores, limites e opções deste arquivo são ILUSTRATIVOS.
   Nada aqui é tabela de preço, capacidade certificada ou oferta real.
   Para ligar a uma operação de verdade, troque os números aqui:
   nenhum componente guarda preço ou regra.
   ============================================================ */

export const DEMO = true;
export const CURRENCY = "BRL";

export type DestinationId = "rio" | "angra";
export type DurationId = "4h" | "6h" | "8h";

export const DESTINATIONS: {
  id: DestinationId;
  name: string;
  line: string;
  image: string;
  clip: string;
}[] = [
  { id: "rio", name: "Rio de Janeiro", line: "A cidade vista de onde ela fica mais bonita.", image: "cm08_rio", clip: "rio" },
  { id: "angra", name: "Angra dos Reis", line: "Água verde, ilha e nenhuma pressa.", image: "e2_canal", clip: "ilhas" },
];

export const BOAT = {
  id: "intermarine-42-fly",
  name: "Intermarine 42 Fly",
  image: "barco_perfil",
};

export const DURATIONS: { id: DurationId; name: string; hours: number }[] = [
  { id: "4h", name: "Meio dia", hours: 4 },
  { id: "6h", name: "Dia", hours: 6 },
  { id: "8h", name: "Dia inteiro", hours: 8 },
];

/** Valor base: barco com tripulação, por destino e duração. */
export const BASE_PRICE: Record<DestinationId, Record<DurationId, number>> = {
  rio: { "4h": 6900, "6h": 9400, "8h": 11900 },
  angra: { "4h": 7900, "6h": 10900, "8h": 13900 },
};

/** Limite demonstrativo. A capacidade real depende da documentação da embarcação. */
export const GUESTS = { min: 2, max: 12, default: 6 };

export type ToyId = "jet" | "seabob" | "pool" | "inflatables";
export const TOYS: Record<
  ToyId,
  { name: string; unit: string; price: number; max: number; image: string; note?: string }
> = {
  jet: { name: "Jet ski", unit: "por unidade", price: 1800, max: 2, image: "e8_jet", note: "Com colete e instrução antes de sair." },
  seabob: { name: "Seabob", unit: "por unidade", price: 1200, max: 2, image: "f_seabobs", note: "O laranja e o azul da frota DAYOFF." },
  pool: { name: "Floating Pool", unit: "por dia", price: 1500, max: 1, image: "cm05_piscina", note: "A piscina amarrada na popa." },
  inflatables: { name: "Infláveis", unit: "conjunto", price: 600, max: 1, image: "e6_cinema", note: "Boias e colchões para ficar na água." },
};

export type FoodId = "none" | "lunch" | "bbq" | "seafood" | "chef";
export const FOOD: { id: FoodId; name: string; line: string; perGuest: number; image: string }[] = [
  { id: "none", name: "Sem gastronomia", line: "Você leva o que quiser.", perGuest: 0, image: "cm07_mesa" },
  { id: "lunch", name: "Almoço a bordo", line: "Mesa fresca, servida no meio do dia.", perGuest: 180, image: "f_servir" },
  { id: "bbq", name: "Premium BBQ", line: "Brasa acesa com o barco fundeado.", perGuest: 260, image: "f_taste_a" },
  { id: "seafood", name: "Seafood Experience", line: "Camarão, limão e pouca conversa.", perGuest: 340, image: "f_taste_b" },
  { id: "chef", name: "Private Chef", line: "Um menu pensado para o seu grupo.", perGuest: 480, image: "f_taste_b" },
];

export type DrinksId = "none" | "soft" | "bar" | "premium";
export const DRINKS: { id: DrinksId; name: string; line: string; perGuest: number }[] = [
  { id: "none", name: "Sem bebidas", line: "", perGuest: 0 },
  { id: "soft", name: "Fresh bar", line: "Água, sucos e gelo o dia todo.", perGuest: 60 },
  { id: "bar", name: "Open bar", line: "Drinques e cerveja gelada.", perGuest: 140 },
  { id: "premium", name: "Premium bar", line: "Carta completa, com espumante.", perGuest: 220 },
];

export type ServiceId = "hospitality" | "media";
export const SERVICES: Record<ServiceId, { name: string; line: string; price: number }> = {
  hospitality: { name: "Hospitalidade personalizada", line: "Anfitrião dedicado e a mesa do seu jeito.", price: 900 },
  media: { name: "Foto e vídeo do dia", line: "Alguém registra. Você só vive.", price: 1600 },
};

export type OccasionId = "private" | "birthday" | "sunset" | "celebration";
export const OCCASIONS: { id: OccasionId; name: string; line: string; price: number; image: string }[] = [
  { id: "private", name: "Passeio privativo", line: "Só o seu grupo e o mar.", price: 0, image: "cm01_aereo" },
  { id: "birthday", name: "Aniversário", line: "Bolo, mesa e uma surpresa a bordo.", price: 1200, image: "f_brinde" },
  { id: "sunset", name: "Sunset", line: "A volta acontece com o sol caindo.", price: 800, image: "f_sol" },
  { id: "celebration", name: "Celebração", line: "Pedido, bodas, conquista. Você diz o motivo.", price: 1800, image: "d3_fly" },
];
export const DJ = { name: "Private DJ Session", line: "Um DJ a bordo no trecho que você escolher.", price: 2500 };

export type GuestKitId = "none" | "essential" | "full";
export const GUEST_KITS: { id: GuestKitId; name: string; line: string; perGuest: number }[] = [
  { id: "none", name: "Sem kit", line: "", perGuest: 0 },
  { id: "essential", name: "Kit Essential", line: "Toalha e pulseira para cada convidado.", perGuest: 190 },
  { id: "full", name: "Experience Kit", line: "Toalha, bolsa, boné e pulseira.", perGuest: 420 },
];
