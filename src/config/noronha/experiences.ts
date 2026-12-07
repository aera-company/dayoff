/* DAYOFF Noronha Edition · THE ISLAND COLLECTION
   Sete experiências conceituais. Texto, mídia e as atividades que cada uma
   leva para o builder. Valores ficam em ./pricing.ts, regras em ./rules.ts.
   Operação, agenda e autorizações dependem de operadores credenciados e da
   administração do Parque Nacional Marinho: nada aqui é oferta confirmada. */

export type ExpId =
  | "deep-blue" | "ocean-flow" | "water-ride" | "wild-trails"
  | "island-cruise" | "island-table" | "golden-hours";

export type Experience = {
  id: ExpId;
  index: string;
  name: string;
  kinds: string;      // o que é, em português
  line: string;       // a frase do brief
  text: string;       // apoio comercial
  clip: string;       // loop principal (public/media/noronha/clips)
  clip2: string;      // segundo loop, detalhe
  image: string;      // foto de campanha
  alt: string;
  tone: "midnight" | "salt" | "acid" | "ocean";
  note: string;       // condição ou cuidado, sempre visível
  add: string;        // atividade que o botão "Adicionar à minha jornada" liga
};

export const EXPERIENCES: Experience[] = [
  {
    id: "deep-blue", index: "01", name: "Deep Blue", kinds: "Mergulho autônomo · Batismo · Snorkeling",
    line: "Existe um outro mundo logo abaixo da superfície.",
    text: "Do primeiro fôlego com cilindro ao mergulho de quem já tem certificação. Sempre com instrutor e operadora credenciada.",
    clip: "deep-blue", clip2: "deep-blue-2", image: "n09", alt: "Mergulhadora em apneia sob os feixes de sol",
    tone: "midnight", note: "Fauna só de longe. Mergulho com cilindro pede intervalo antes do voo.", add: "batismo",
  },
  {
    id: "ocean-flow", index: "02", name: "Ocean Flow", kinds: "Canoa havaiana · Remada coletiva · Nascer do sol",
    line: "Encontre seu ritmo no oceano.",
    text: "Seis remos no mesmo tempo, saída antes do sol. A ilha acorda de frente para você.",
    clip: "ocean-flow", clip2: "ocean-flow-2", image: "n24", alt: "Canoa havaiana diante do Morro do Pico ao amanhecer",
    tone: "salt", note: "Saída ao amanhecer, sujeita ao mar do dia.", add: "canoa",
  },
  {
    id: "water-ride", index: "03", name: "Water Ride", kinds: "Bicicleta aquática",
    line: "Duas rodas. Outra perspectiva.",
    text: "Pedalar em cima da água transparente, no ritmo da conversa.",
    clip: "water-ride", clip2: "water-ride-2", image: "n12", alt: "Casal pedalando bicicletas aquáticas, visto de cima",
    tone: "acid", note: "Equipamento conceitual: o modelo final segue o do operador local.", add: "bike",
  },
  {
    id: "wild-trails", index: "04", name: "Wild Trails", kinds: "Trilhas · Mirantes · Exploração da ilha",
    line: "Os melhores caminhos nem sempre estão no mapa.",
    text: "Terra vermelha, mata seca e o Atlântico inteiro lá embaixo. Com guia e no horário certo.",
    clip: "wild-trails", clip2: "wild-trails-2", image: "n13", alt: "Casal subindo uma trilha de terra vermelha sobre a baía",
    tone: "midnight", note: "Várias trilhas do parque exigem agendamento e guia credenciado.", add: "trilha",
  },
  {
    id: "island-cruise", index: "05", name: "Island Cruise", kinds: "Passeio náutico · Descoberta da costa",
    line: "Noronha, vista de outro lugar.",
    text: "A costa pelo lado do mar, em barco da ilha, com tempo para parar e olhar.",
    clip: "island-cruise", clip2: "island-cruise-2", image: "n29", alt: "Os quatro amigos na proa de um barco ao entardecer",
    tone: "ocean", note: "Saída privativa só quando o operador confirmar.", add: "barco",
  },
  {
    id: "island-table", index: "06", name: "Island Table", kinds: "Gastronomia · Hospitalidade · Sabores locais",
    line: "O melhor da ilha também está à mesa.",
    text: "Peixe do dia na brasa, mesa comprida, gente da ilha cozinhando.",
    clip: "island-table", clip2: "island-table-2", image: "n15", alt: "Dois casais à mesa com peixe na brasa e o mar ao fundo",
    tone: "salt", note: "Casas e cardápios entram com os parceiros locais.", add: "jantar",
  },
  {
    id: "golden-hours", index: "07", name: "Golden Hours", kinds: "Sunset · Encontros · Celebrações",
    line: "Alguns dias merecem terminar devagar.",
    text: "O sol desce atrás do Dois Irmãos. A conversa continua.",
    clip: "golden-hours", clip2: "golden-hours-2", image: "n16", alt: "Dois casais na pedra olhando o pôr do sol ao lado do Morro Dois Irmãos",
    tone: "acid", note: "Mirantes têm lotação e horário: chegue cedo.", add: "sunset",
  },
];

export const expById = (id: ExpId) => EXPERIENCES.find((e) => e.id === id)!;
