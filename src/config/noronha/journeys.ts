/* THE ISLAND JOURNEY · uma inspiração de quatro dias. Não é roteiro fixo
   nem disponibilidade confirmada: é um ponto de partida que o visitante
   leva para o builder e muda como quiser. */
export type InspirationDay = { index: string; title: string; text: string; image?: string; clip?: string; alt: string; acts: string[] };

export const INSPIRATION: InspirationDay[] = [
  { index: "01", title: "Arrival & golden hours", text: "Chegada, reconhecimento da ilha e o primeiro pôr do sol.", clip: "arrival", alt: "Viajante olhando a ilha pela janela do avião", acts: ["sunset"] },
  { index: "02", title: "Into the blue", text: "Mergulho, snorkeling e a mesa da ilha.", clip: "deep-blue", alt: "Mergulhador fazendo sinal de OK ao lado do instrutor", acts: ["batismo", "snorkel", "frutos-do-mar"] },
  { index: "03", title: "Go wild", text: "Canoa havaiana ao amanhecer, trilha e descoberta.", clip: "ocean-flow", alt: "Canoa havaiana remando ao amanhecer", acts: ["canoa", "mirantes", "jantar"] },
  { index: "04", title: "Ocean escape", text: "Passeio náutico, descanso e celebração.", clip: "island-cruise", alt: "Barco de madeira navegando pela costa da ilha", acts: ["barco", "celebracao"] },
];

/* O que o botão "Começar por esta jornada" aplica: 4 noites, com os dias sugeridos. */
export const INSPIRATION_PRESET = {
  nights: 4,
  days: { sunset: 0, batismo: 1, snorkel: 1, "frutos-do-mar": 1, canoa: 2, mirantes: 2, jantar: 2, barco: 3, celebracao: 3 } as Record<string, number>,
};
