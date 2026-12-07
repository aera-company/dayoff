/* DAYOFF Noronha Edition · catálogo do Island Experience Builder.
   Cada atividade tem etapa, turnos possíveis, imagem que responde à escolha
   e uma chave de preço (valores em ./pricing.ts). Novas ofertas de parceiros
   entram aqui, sem tocar na interface. `conditional` = depende de confirmação
   do operador e aparece assim no builder. */
import type { ExpId } from "./experiences";

export type Slot = "morning" | "afternoon" | "sunset" | "night";
export type StepId = "ocean" | "explore" | "taste";

export type Activity = {
  id: string;
  step: StepId;
  exp: ExpId;
  name: string;
  hint: string;
  slots: Slot[];
  scuba?: boolean;        // entra na regra de intervalo antes do voo
  effort?: "alto";        // duas atividades de esforço alto não dividem o mesmo dia
  conditional?: string;   // aviso de disponibilidade
  image: string;          // public/media/noronha/img
  clip?: string;          // public/media/noronha/clips
};

export const ACTIVITIES: Activity[] = [
  // STEP 02 · OCEAN EXPERIENCES
  { id: "autonomo", step: "ocean", exp: "deep-blue", name: "Mergulho autônomo", hint: "Para quem tem certificação", slots: ["morning", "afternoon"], scuba: true, effort: "alto", image: "t_scuba", clip: "deep-blue" },
  { id: "batismo", step: "ocean", exp: "deep-blue", name: "Batismo", hint: "Primeira vez com cilindro, com instrutor", slots: ["morning", "afternoon"], scuba: true, image: "n10", clip: "deep-blue" },
  { id: "snorkel", step: "ocean", exp: "deep-blue", name: "Snorkeling", hint: "Máscara, nadadeira e a baía", slots: ["morning", "afternoon"], image: "n33", clip: "deep-blue-2" },
  { id: "canoa", step: "ocean", exp: "ocean-flow", name: "Canoa havaiana", hint: "Remada ao nascer do sol", slots: ["morning"], effort: "alto", image: "n11", clip: "ocean-flow" },
  { id: "bike", step: "ocean", exp: "water-ride", name: "Bicicleta aquática", hint: "Pedalar sobre a água", slots: ["morning", "afternoon"], image: "n12", clip: "water-ride" },
  { id: "barco", step: "ocean", exp: "island-cruise", name: "Passeio náutico compartilhado", hint: "A costa em barco da ilha", slots: ["morning", "afternoon"], image: "t_cruise", clip: "island-cruise" },
  { id: "barco-privativo", step: "ocean", exp: "island-cruise", name: "Passeio náutico privativo", hint: "O barco só para o grupo", slots: ["morning", "afternoon"], conditional: "Se disponível com o operador", image: "n29", clip: "island-cruise-2" },
  // STEP 03 · EXPLORE THE ISLAND
  { id: "trilha", step: "explore", exp: "wild-trails", name: "Trilha guiada", hint: "Com guia credenciado", slots: ["morning", "afternoon"], effort: "alto", conditional: "Algumas trilhas exigem agendamento", image: "n13", clip: "wild-trails" },
  { id: "mirantes", step: "explore", exp: "wild-trails", name: "Mirantes", hint: "Sancho, Dois Irmãos e o que a luz pedir", slots: ["morning", "afternoon"], image: "n02", clip: "irmaos" },
  { id: "ilha", step: "explore", exp: "wild-trails", name: "Passeio pela ilha", hint: "De buggy, com paradas", slots: ["morning", "afternoon"], image: "n40", clip: "wild-trails-2" },
  { id: "foto", step: "explore", exp: "golden-hours", name: "Experiência fotográfica", hint: "Um fotógrafo acompanha o grupo", slots: ["morning", "afternoon", "sunset"], image: "n19" },
  { id: "sunset", step: "explore", exp: "golden-hours", name: "Sunset", hint: "O fim do dia no lugar certo", slots: ["sunset"], image: "n16", clip: "golden-hours" },
  // STEP 04 · TASTE & CONNECT
  { id: "almoco", step: "taste", exp: "island-table", name: "Almoço", hint: "Mesa de dia, pé na areia", slots: ["afternoon"], image: "n15" },
  { id: "jantar", step: "taste", exp: "island-table", name: "Jantar", hint: "A mesa da ilha, à noite", slots: ["night"], image: "n25", clip: "island-table-2" },
  { id: "frutos-do-mar", step: "taste", exp: "island-table", name: "Frutos do mar", hint: "Peixe do dia na brasa", slots: ["night", "afternoon"], image: "t_brasa", clip: "island-table" },
  { id: "celebracao", step: "taste", exp: "golden-hours", name: "Celebração", hint: "Aniversário, pedido, encontro", slots: ["sunset", "night"], image: "t_toast", clip: "island-table-2" },
  { id: "especial", step: "taste", exp: "island-table", name: "Experiência especial", hint: "Sob medida, com parceiros locais", slots: ["night", "sunset"], conditional: "Sob consulta com parceiros", image: "n30" },
];

export const STEPS: { id: StepId; index: string; title: string; lead: string }[] = [
  { id: "ocean", index: "02", title: "Ocean experiences", lead: "O que acontece na água." },
  { id: "explore", index: "03", title: "Explore the island", lead: "O que acontece em terra." },
  { id: "taste", index: "04", title: "Taste & connect", lead: "O que acontece à mesa." },
];

export const SLOT_NAMES: Record<Slot, string> = { morning: "Manhã", afternoon: "Tarde", sunset: "Pôr do sol", night: "Noite" };

export const PARTIES = [
  { id: "casal", name: "Casal", people: 2 },
  { id: "amigos", name: "Amigos", people: 4 },
  { id: "familia", name: "Família", people: 4 },
] as const;
export type PartyId = (typeof PARTIES)[number]["id"];

/* Preferências: só ordenam sugestões e o texto do resumo. Não mudam preço. */
export const PREFS = [
  { id: "agua", name: "Mais água" },
  { id: "terra", name: "Mais terra" },
  { id: "mesa", name: "Boa mesa" },
  { id: "devagar", name: "Sem pressa" },
] as const;
export type PrefId = (typeof PREFS)[number]["id"];

export const actById = (id: string) => ACTIVITIES.find((a) => a.id === id);
