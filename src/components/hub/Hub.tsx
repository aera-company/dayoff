"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/* HUB · a porta de entrada da DAYOFF.
   Dois mares, uma marca. A tela é o switch OFF aberto: à esquerda Rio de
   Janeiro e Angra dos Reis (Sunburn), à direita Fernando de Noronha (Acid
   Sun). Passar o mouse (ou focar pelo teclado) abre o lado, toca o filme
   daquele destino e desliza o botão do switch central para lá. Clicar entra.
   No celular, os dois destinos ficam empilhados e o vídeo toca quando o
   lado está na tela. Sem intro obrigatória: tudo é link desde o primeiro
   quadro. */

type Side = "rio" | "noronha";
const DEST = {
  rio: {
    href: "/rio-angra",
    eyebrow: "Ocean Playground",
    title: ["Rio", "& Angra"],
    places: "Rio de Janeiro · Angra dos Reis",
    line: "Out of office. Into the ocean.",
    text: "Um dia inteiro no mar: barco, Seabob, mergulho e pôr do sol. Você monta, a DAYOFF cuida.",
    cta: "Entrar no Rio & Angra",
    video: { d: "/media/hero/hero_desktop.mp4", m: "/media/hero/hero_mobile.mp4" },
    poster: { d: "/media/hero/hero_desktop_poster.jpg", m: "/media/hero/hero_mobile_poster.jpg" },
    tone: "bg-sunburn text-salt",
    dot: "bg-sunburn",
  },
  noronha: {
    href: "/noronha",
    eyebrow: "Edição especial",
    title: ["Noronha", "Edition"],
    places: "Fernando de Noronha · Pernambuco",
    line: "Go wild. Feel free.",
    text: "Mergulho, canoa havaiana, trilhas e a mesa da ilha, numa jornada de vários dias que você monta.",
    cta: "Entrar na Noronha Edition",
    video: { d: "/media/noronha/hero/hero_desktop.mp4", m: "/media/noronha/hero/hero_mobile.mp4" },
    poster: { d: "/media/noronha/hero/hero_desktop_poster.jpg", m: "/media/noronha/hero/hero_mobile_poster.jpg" },
    tone: "bg-acid text-midnight",
    dot: "bg-acid",
  },
} as const;

/* Links antigos de orçamento e de jornada chegavam na raiz (/#d=..., /#j=...).
   Agora cada um tem a sua página: encaminha sem perder o estado. */
function useLegacyHash() {
  useEffect(() => {
    const go = () => {
      const h = window.location.hash;
      if (/[#&]d=/.test(h)) window.location.replace(`/rio-angra${h}`);
      else if (/[#&]j=/.test(h)) window.location.replace(`/noronha${h}`);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
}

function Panel({ side, active, onEnter, mobile }: { side: Side; active: boolean; onEnter: () => void; mobile: boolean }) {
  const d = DEST[side];
  const ref = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // desktop: toca só o lado aberto; mobile: toca o que está na tela
  const play = !reduced && inView && (mobile || active);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (play) {
      const src = mobile ? d.video.m : d.video.d;
      if (el.getAttribute("src") !== src) el.src = src;
      el.play().catch(() => {});
    } else el.pause();
  }, [play, mobile, d]);

  return (
    <Link
      href={d.href}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      aria-label={`${d.cta}: ${d.places}`}
      className={`group relative block min-h-[50svh] overflow-hidden bg-midnight [container-type:inline-size] focus-visible:!rounded-none focus-visible:!outline-[3px] focus-visible:!outline-offset-[-6px] focus-visible:!outline-acid text-salt transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] md:min-h-0 md:basis-0 ${active ? "md:grow-[1.9]" : "md:grow"}`}
    >
      <picture>
        <source media="(max-width: 767px)" srcSet={d.poster.m} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.poster.d} alt="" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" aria-hidden tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03]" />
      <div className={`absolute inset-0 transition-colors duration-700 ${active || mobile ? "bg-midnight/25" : "bg-midnight/60"}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-transparent to-midnight/40" />

      <div className={`relative flex h-full min-h-[50svh] flex-col justify-end p-5 pt-24 md:min-h-[100svh] md:p-8 md:pb-10 ${side === "noronha" ? "md:items-end md:text-right" : ""}`}>
        <p className="label flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${d.dot}`} />{d.eyebrow}</p>
        <h2 className="display mt-4 text-[15cqw] leading-[0.82]">
          {d.title[0]}<br />{d.title[1]}<span className={side === "noronha" ? "text-acid" : "text-sunburn"}>.</span>
        </h2>
        <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${active || mobile ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="overflow-hidden">
            <p className="display mt-5 text-[6.4vw] md:text-[min(2.1vw,4.4cqw)]">{d.line}</p>
            <p className={`mt-3 max-w-[38ch] text-[15px] font-medium leading-snug text-salt/80 md:text-[16px] ${side === "noronha" ? "md:ml-auto" : ""}`}>{d.text}</p>
            <span className={`mt-6 inline-flex h-12 items-center gap-3 rounded-full pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] ${d.tone}`}>
              {d.cta}
              <span aria-hidden className="h-8 w-8 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:scale-[.82]" />
            </span>
          </div>
        </div>
        <p className="label mt-5 text-salt/70">{d.places}</p>
      </div>
    </Link>
  );
}

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

export function Hub() {
  useLegacyHash();
  const [side, setSide] = useState<Side>("rio");
  const mobile = useIsMobile();

  return (
    <>
      <section id="top" aria-label="Escolha o seu destino" className="relative bg-midnight">
        <h1 className="sr-only">DAYOFF · Ocean Playground. Escolha o seu destino: Rio de Janeiro e Angra dos Reis, ou Fernando de Noronha.</h1>
        <div className="flex flex-col md:h-[100svh] md:flex-row">
          <Panel side="rio" active={side === "rio"} onEnter={() => setSide("rio")} mobile={mobile} />
          <Panel side="noronha" active={side === "noronha"} onEnter={() => setSide("noronha")} mobile={mobile} />
        </div>

        {/* o switch OFF no centro: o botão vai para o lado escolhido */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
          <div className="relative flex h-[84px] w-[164px] items-center rounded-full bg-salt shadow-[0_20px_60px_rgba(0,0,0,.35)]">
            <span className={`absolute top-[10px] h-[64px] w-[64px] rounded-full transition-[left,background-color] duration-[700ms] ease-[cubic-bezier(.3,1.4,.5,1)] ${side === "rio" ? "left-[10px] bg-sunburn" : "left-[90px] bg-acid"}`} />
          </div>
          <p className="label mt-3 text-center text-salt">Choose your water</p>
        </div>
      </section>

      <section className="bg-salt px-4 py-16 text-midnight md:px-8 md:py-24">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="wordmark text-[17vw] leading-[0.85] md:text-[8.6vw]">DAYOFF<span className="text-sunburn">.</span></p>
            <p className="label mt-4">Ocean Playground · Fashion. Freedom. Fun.</p>
          </div>
          <div className="md:col-span-5 md:pt-4">
            <p className="text-[26px] font-extrabold leading-[1.05] tracking-tight md:text-[32px]">Uma marca. Dois mares. O mesmo jeito de tirar o dia.</p>
            <p className="mt-5 max-w-[42ch] text-[16px] font-medium leading-snug text-midnight/75">
              No Rio e em Angra, um dia no mar que você monta em minutos. Em Noronha, uma jornada de vários dias entre água, trilha e mesa. Escolha o destino e comece.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/rio-angra" className="group inline-flex h-12 items-center gap-3 rounded-full bg-sunburn pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-midnight">
                Rio & Angra<span aria-hidden className="h-8 w-8 rounded-full bg-salt transition-transform group-hover:scale-[.82]" />
              </Link>
              <Link href="/noronha" className="group inline-flex h-12 items-center gap-3 rounded-full bg-acid pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] text-midnight hover:bg-midnight hover:text-salt">
                Noronha<span aria-hidden className="h-8 w-8 rounded-full bg-midnight transition-transform group-hover:scale-[.82] group-hover:bg-acid" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-salt/15 bg-midnight py-4 text-salt" aria-hidden>
        <div className="marquee flex w-max gap-10 whitespace-nowrap">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="display flex items-center gap-10 text-[34px]">Just add water. <span className={`h-4 w-8 rounded-full ${i % 2 ? "bg-acid" : "bg-sunburn"}`} /></span>
          ))}
        </div>
      </div>

      <footer className="bg-midnight px-4 py-10 text-salt md:px-8 md:py-14">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="label grid content-end gap-2 md:col-span-4">
            <span className="text-salt/50">Destinos</span>
            <Link href="/rio-angra" className="hover:text-sunburn">Rio de Janeiro · Angra dos Reis</Link>
            <Link href="/noronha" className="hover:text-acid">Fernando de Noronha · Noronha Edition</Link>
          </div>
          <div className="grid content-end gap-2 md:col-span-5 md:col-start-8">
            <span className="label text-salt/50">AERA / Concept Project</span>
            <p className="text-[13px] leading-snug text-salt/70">
              DAYOFF é uma marca conceitual criada pela AERA · Creative Intelligence. Não é uma operação comercial. Valores, roteiros e disponibilidade são demonstrativos. Imagens geradas com IA. Logotipo provisório.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
