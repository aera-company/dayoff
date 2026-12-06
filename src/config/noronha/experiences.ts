/* DAYOFF Noronha Edition · catálogo conceitual das experiências.
   Textos e regras de agenda. Valores ficam em ./pricing.ts.
   Operação, horários e regras reais dependem dos operadores credenciados
   e da administração do Parque Nacional Marinho. */

export type ExpId =
  | "deep-blue" | "ocean-flow" | "water-ride" | "wild-trails"
  | "island-cruise" | "island-table" | "golden-hours";

/* Turnos do dia. Manhã e tarde contam no limite do ritmo; pôr do sol e noite não. */
export type Slot = "morning" | "afternoon" | "sunset" | "night";

export type DeepBlueMode = "snorkel" | "batismo" | "credenciado";

export type Experience = {
  id: ExpId;
  index: string;
  name: string;
  short: string;
  text: string;
  image: string;
  alt: string;
  detail: string; // imagem secundária (equipamento ou ambiente)
  detailAlt: string;
  slots: Slot[];
  max: number; // vezes por jornada
};

export const EXPERIENCES: Experience[] = [
  {
    id: "deep-blue", index: "01", name: "Deep Blue", short: "Mergulho, batismo e snorkel.",
    text: "Primeira vez com cilindro ou mergulho livre na baía. Sempre com instrutor e operadora credenciada.",
    image: "n09", alt: "Mergulhadora em apneia sob os feixes de sol, com uma tartaruga ao longe",
    detail: "n10", detailAlt: "Batismo de mergulho com instrutor ao lado, sobre a areia do recife",
    slots: ["morning", "afternoon"], max: 3,
  },
  {
    id: "ocean-flow", index: "02", name: "Ocean Flow", short: "Canoa havaiana.",
    text: "Seis remos no mesmo tempo, saída antes do sol. Quem aparece no caminho decide o ritmo.",
    image: "n11", alt: "Quatro amigos e um capitão remando numa canoa havaiana ao amanhecer, Morro do Pico ao fundo",
    detail: "n06", detailAlt: "Canoa havaiana na areia da Praia do Porto, antes do amanhecer",
    slots: ["morning"], max: 2,
  },
  {
    id: "water-ride", index: "03", name: "Water Ride", short: "Bicicleta aquática.",
    text: "Pedalar em cima do mar transparente, da praia do Porto até onde a ilha deixa.",
    image: "n12", alt: "Casal pedalando bicicletas aquáticas sobre água turquesa, visto de cima",
    detail: "n07", detailAlt: "Bicicleta aquática de pedal sobre flutuadores, ancorada em água rasa",
    slots: ["morning", "afternoon"], max: 2,
  },
  {
    id: "wild-trails", index: "04", name: "Wild Trails", short: "Trilhas e mirantes.",
    text: "Terra vermelha, mata seca e o Atlântico inteiro lá embaixo.",
    image: "n13", alt: "Casal subindo uma trilha de terra vermelha sobre uma baía turquesa",
    detail: "n02", detailAlt: "Baía do Sancho vista do alto do penhasco, com dois nadadores minúsculos",
    slots: ["morning", "afternoon"], max: 3,
  },
  {
    id: "island-cruise", index: "05", name: "Island Cruise", short: "Passeio pela costa.",
    text: "A ilha vista do mar, com tempo para parar e olhar.",
    image: "n14", alt: "Dois amigos na proa de um barco de madeira apontando para o mar",
    detail: "n01", detailAlt: "Morro do Pico visto do mar na primeira luz do dia",
    slots: ["morning", "afternoon"], max: 1,
  },
  {
    id: "island-table", index: "06", name: "Island Table", short: "Gastronomia local.",
    text: "Peixe do dia, mesa comprida, gente da ilha cozinhando.",
    image: "n15", alt: "Dois casais rindo à mesa com peixe na brasa, mandioca e limão, o mar ao fundo",
    detail: "n03", detailAlt: "Basalto vulcânico com espuma do mar",
    slots: ["night"], max: 6,
  },
  {
    id: "golden-hours", index: "07", name: "Golden Hours", short: "Pôr do sol e celebração.",
    text: "O dia termina devagar. A conversa, não.",
    image: "n16", alt: "Dois casais sentados na pedra olhando o pôr do sol ao lado do Morro Dois Irmãos",
    detail: "n05", detailAlt: "Mulher saindo da água e respirando, com o Morro Dois Irmãos ao fundo",
    slots: ["sunset"], max: 6,
  },
];

export const DEEP_BLUE_MODES: { id: DeepBlueMode; name: string; scuba: boolean }[] = [
  { id: "snorkel", name: "Snorkel", scuba: false },
  { id: "batismo", name: "Batismo", scuba: true },
  { id: "credenciado", name: "Mergulho credenciado", scuba: true },
];

export const RHYTHMS = [
  { id: "selvagem", name: "Selvagem", perDay: 3 },
  { id: "equilibrado", name: "Equilibrado", perDay: 2 },
  { id: "devagar", name: "Devagar", perDay: 1 },
] as const;
export type RhythmId = (typeof RHYTHMS)[number]["id"];

export const OCCASIONS = [
  { id: "nenhuma", name: "Nenhuma" },
  { id: "aniversario", name: "Aniversário" },
  { id: "lua-de-mel", name: "Lua de mel" },
  { id: "amigos", name: "Amigos" },
] as const;
export type OccasionId = (typeof OCCASIONS)[number]["id"];

export const SLOT_NAMES: Record<Slot, string> = {
  morning: "Manhã",
  afternoon: "Tarde",
  sunset: "Pôr do sol",
  night: "Noite",
};

export const expById = (id: ExpId) => EXPERIENCES.find((e) => e.id === id)!;
