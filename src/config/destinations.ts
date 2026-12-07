/* DAYOFF · destinos da plataforma. Um destino novo entra aqui (rota, cor,
   loops da home e textos) sem reconstruir a home nem as outras páginas.
   Cada destino guarda o próprio estado comercial (configurador de Rio e
   Angra em `dayoff.rio-angra.v1`, jornada de Noronha em
   `dayoff.noronha.journey.v1`); a sacola da Supply é uma só. */
export type DestId = "rio-angra" | "noronha";

export type Destination = {
  id: DestId;
  href: string;
  short: string;       // rótulo curto da navegação
  title: string;       // título na home global
  experience: string;  // a experiência
  line: string;        // a assinatura do universo
  text: string;
  cta: string;
  places: string;
  color: string;       // cor-assinatura
  ink: string;         // tinta sobre a cor
  loop: { desktop: string; mobile: string };
  poster: { desktop: string; mobile: string };
};

const G = "/media/global";

export const DESTINATIONS: Record<DestId, Destination> = {
  "rio-angra": {
    id: "rio-angra",
    href: "/rio-angra",
    short: "Rio & Angra",
    title: "Rio & Angra",
    experience: "The yacht experience",
    line: "Just add water.",
    text: "Um dia inteiro no mar: lancha, Seabob, mergulho, mesa e pôr do sol. Você monta, a DAYOFF cuida.",
    cta: "Explore Rio & Angra",
    places: "Rio de Janeiro · Angra dos Reis",
    color: "#FF4D00",
    ink: "#F5F2E9",
    loop: { desktop: `${G}/rio_angra_global_hero_desktop.mp4`, mobile: `${G}/rio_angra_global_hero_mobile.mp4` },
    poster: { desktop: `${G}/rio_angra_global_hero_desktop_poster.jpg`, mobile: `${G}/rio_angra_global_hero_mobile_poster.jpg` },
  },
  noronha: {
    id: "noronha",
    href: "/noronha",
    short: "Noronha",
    title: "Noronha",
    experience: "The island experience",
    line: "Go wild. Feel free.",
    text: "Mergulho, canoa havaiana, trilhas e a mesa da ilha, numa jornada de vários dias que você monta.",
    cta: "Explore Noronha",
    places: "Fernando de Noronha · Pernambuco",
    color: "#DFFF36",
    ink: "#111111",
    loop: { desktop: `${G}/noronha_global_hero_desktop.mp4`, mobile: `${G}/noronha_global_hero_mobile.mp4` },
    poster: { desktop: `${G}/noronha_global_hero_desktop_poster.jpg`, mobile: `${G}/noronha_global_hero_mobile_poster.jpg` },
  },
};

export const DEST_ORDER: DestId[] = ["rio-angra", "noronha"];
