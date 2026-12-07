"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { DESTINATIONS, type DestId } from "@/config/destinations";

/* DAYOFF · GLOBAL HOME · CHOOSE YOUR ESCAPE
   Uma tela, dois universos. A costura entre eles é diagonal e se move:
   o destino em foco ocupa cerca de 72% e o outro continua visível. O switch
   OFF mora na costura e é o seletor: a bolinha vai para o lado escolhido e
   ganha a cor do destino (Sunburn ou Acid Sun). Clicar abre o universo até
   a tela inteira e entra na página. No celular, os dois territórios ficam
   empilhados e o toque escolhe. Tudo é link desde o primeiro quadro; sem
   intro obrigatória; com movimento reduzido, a navegação é direta. */

type Focus = DestId | null;
const SEAM: Record<"none" | DestId, number> = { none: 50, "rio-angra": 72, noronha: 28 };

/* Links antigos (/#d=..., /#j=...) seguem para a página do destino com o estado. */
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

/* Aparelho ou conexão modesta: só posters. */
function useLite() {
  const [lite, setLite] = useState(false);
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const id = window.setTimeout(() => setLite(!!c?.saveData || /(^|-)2g|3g/.test(c?.effectiveType ?? "") || (mem !== undefined && mem < 2)), 0);
    return () => window.clearTimeout(id);
  }, []);
  return lite;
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

function Loop({ id, mobile, play }: { id: DestId; mobile: boolean; play: boolean }) {
  const d = DESTINATIONS[id];
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (play) {
      const src = mobile ? d.loop.mobile : d.loop.desktop;
      if (el.getAttribute("src") !== src) el.src = src;
      el.play().catch(() => {});
    } else el.pause();
  }, [play, mobile, d]);
  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet={d.poster.mobile} />
        <img src={d.poster.desktop} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />
    </>
  );
}

function Territory({ id, focus, leaving, mobile, lite, onFocus, onGo }: {
  id: DestId; focus: Focus; leaving: Focus; mobile: boolean; lite: boolean;
  onFocus: (f: Focus) => void; onGo: (id: DestId, e: React.MouseEvent) => void;
}) {
  const d = DESTINATIONS[id];
  const left = id === "rio-angra";
  const on = focus === id || leaving === id;
  const off = (focus !== null && focus !== id) || (leaving !== null && leaving !== id);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // desktop: os dois tocam enquanto nada está em foco; em foco, só o escolhido
  const play = !reduced && !lite && seen && (mobile || !off);

  return (
    <Link
      ref={ref}
      href={d.href}
      onClick={(e) => onGo(id, e)}
      onMouseEnter={() => onFocus(id)}
      onFocus={() => onFocus(id)}
      aria-label={`${d.cta}. ${d.experience}. ${d.places}`}
      className={`gh-territory gh-${left ? "left" : "right"} group block overflow-hidden bg-midnight text-salt`}
      data-on={on}
      data-off={off}
    >
      <div className="gh-media absolute inset-0">
        <Loop id={id} mobile={mobile} play={play} />
      </div>
      <div className={`absolute inset-0 transition-[background-color] duration-700 ${off ? "bg-midnight/65" : "bg-midnight/20"}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/0 to-midnight/45" />

      <div className={`gh-copy absolute bottom-0 flex flex-col p-5 pb-6 md:p-9 md:pb-10 ${left ? "left-0 items-start" : "right-0 items-end text-right"}`}>
        <p className="label flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
          {d.experience}
        </p>
        <h2 className="display mt-3 text-[13.6vw] leading-[0.82] md:text-[min(7.4vw,128px)]">
          {d.title}<span style={{ color: d.color }}>.</span>
        </h2>
        <div className={`gh-reveal grid ${on || mobile ? "gh-open" : ""}`}>
          <div className="overflow-hidden">
            <p className="display mt-4 text-[6.2vw] md:text-[min(2.2vw,38px)]" style={{ color: d.color }}>{d.line}</p>
            <p className={`mt-3 hidden max-w-[34ch] text-[15px] font-medium leading-snug text-salt/80 md:block ${left ? "" : "md:ml-auto"}`}>{d.text}</p>
            <span className="mt-6 inline-flex h-12 items-center gap-3 rounded-full pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em]" style={{ background: d.color, color: d.ink }}>
              {d.cta}
              <span aria-hidden className="h-8 w-8 rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:scale-[.82]" style={{ background: d.ink }} />
            </span>
          </div>
        </div>
        <p className="label mt-4 text-salt/65">{d.places}</p>
      </div>
    </Link>
  );
}

export function Hub() {
  useLegacyHash();
  const router = useRouter();
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const lite = useLite();
  const [focus, setFocus] = useState<Focus>(null);
  const [leaving, setLeaving] = useState<Focus>(null);

  const seam = leaving ? (leaving === "rio-angra" ? 104 : -4) : SEAM[focus ?? "none"];
  const knob = leaving ?? focus;
  const knobColor = knob ? DESTINATIONS[knob].color : "var(--midnight)";

  // clicar: o universo escolhido abre até a tela inteira e só então a página troca
  const go = (id: DestId, e: React.MouseEvent) => {
    if (reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setFocus(id);
    setLeaving(id);
    window.setTimeout(() => router.push(DESTINATIONS[id].href), 560);
  };

  return (
    <>
      <section
        id="top"
        aria-label="Escolha o seu destino"
        className="gh relative h-[100svh] min-h-[640px] overflow-hidden bg-midnight"
        style={{ ["--seam" as string]: `${seam}%` }}
        data-leaving={leaving ?? undefined}
        onMouseLeave={() => { if (!leaving) setFocus(null); }}
      >
        <h1 className="sr-only">DAYOFF. Choose your escape: Rio de Janeiro e Angra dos Reis, ou Fernando de Noronha.</h1>
        <Territory id="rio-angra" focus={focus} leaving={leaving} mobile={mobile} lite={lite} onFocus={setFocus} onGo={go} />
        <Territory id="noronha" focus={focus} leaving={leaving} mobile={mobile} lite={lite} onFocus={setFocus} onGo={go} />

        {/* a costura e o switch: o centro da marca */}
        <div aria-hidden className="gh-seam pointer-events-none absolute inset-y-0 z-10 hidden md:block" />
        <div aria-hidden className="gh-switch pointer-events-none absolute z-20 flex flex-col items-center">
          <span className="relative block h-[56px] w-[104px] rounded-full bg-salt shadow-[0_18px_50px_rgba(0,0,0,.4)] md:h-[84px] md:w-[156px]">
            <span className="gh-knob absolute top-[8px] h-[40px] w-[40px] rounded-full md:top-[12px] md:h-[60px] md:w-[60px]" data-pos={knob ?? "none"} style={{ background: knobColor }} />
          </span>
          <span className="label mt-3 whitespace-nowrap text-salt [text-shadow:0_1px_12px_rgba(0,0,0,.6)]">Choose your escape</span>
        </div>
      </section>

      <Manifesto />
    </>
  );
}

/* ONE BRAND. MANY ESCAPES. · curta: manifesto, filme e Supply. */
function Manifesto() {
  const vid = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const start = () => {
    const v = vid.current;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = "/media/global/dayoff_manifesto.mp4";
    v.controls = true;
    v.play().catch(() => {});
  };
  return (
    <section id="about" className="bg-salt px-4 py-20 text-midnight md:px-8 md:py-28">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <p className="label flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-sunburn" /><span className="h-2 w-2 rounded-full bg-acid ring-1 ring-midnight/20" />About DAYOFF</p>
          <h2 className="display mt-6 text-[14vw] md:text-[6.4vw]">One brand<span className="text-sunburn">.</span><br />Many escapes<span className="text-ocean">.</span></h2>
          <p className="mt-7 max-w-[24ch] text-[26px] font-extrabold leading-[1.05] tracking-tight md:text-[30px]">Uma marca criada para quem prefere colecionar experiências.</p>
          <p className="mt-5 max-w-[42ch] text-[16px] font-medium leading-snug text-midnight/75">
            Desligue da rotina. Escolha seu destino. Viva do seu jeito. No Rio e em Angra, um dia no mar que você monta em minutos. Em Noronha, uma jornada entre água, trilha e mesa.
          </p>
          <p className="display mt-8 text-[9vw] md:text-[2.6vw]">Life is better off.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/supply" className="group inline-flex h-12 items-center gap-3 rounded-full bg-midnight pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-ocean">
              DAYOFF Supply<span aria-hidden className="h-8 w-8 rounded-full bg-salt transition-transform group-hover:scale-[.82]" />
            </Link>
          </div>
        </div>
        <div className="md:col-span-7">
          <div className="relative aspect-video overflow-hidden rounded-[6px] bg-black">
            <video ref={vid} playsInline preload="none" poster="/media/global/dayoff_manifesto_poster.jpg" className="h-full w-full object-cover"
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
            {!playing && (
              <button type="button" onClick={start} aria-label="Tocar o Brand Manifesto, com som" className="absolute inset-0 grid place-items-center bg-midnight/20">
                <span className="flex h-[64px] w-[120px] items-center rounded-full bg-salt p-2 transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] hover:scale-105 md:h-[84px] md:w-[156px] md:p-3">
                  <span className="ml-auto grid h-[48px] w-[48px] place-items-center rounded-full bg-midnight md:h-[60px] md:w-[60px]">
                    <span aria-hidden className="ml-1 h-0 w-0 border-y-[9px] border-l-[14px] border-y-transparent border-l-salt" />
                  </span>
                </span>
              </button>
            )}
          </div>
          <p className="label mt-3 text-midnight/55">DAYOFF · Brand Manifesto · 20 s · com som · trilha provisória · imagens geradas com IA</p>
        </div>
      </div>

      <footer className="mt-20 grid gap-8 border-t border-midnight/20 pt-8 md:grid-cols-12">
        <div className="label grid content-start gap-2 md:col-span-4">
          <span className="text-midnight/50">Destinos</span>
          <Link href="/rio-angra" className="hover:text-sunburn">Rio de Janeiro · Angra dos Reis</Link>
          <Link href="/noronha" className="hover:text-ocean">Fernando de Noronha · Noronha Edition</Link>
          <Link href="/supply" className="hover:text-ocean">DAYOFF Supply</Link>
        </div>
        <div className="grid content-start gap-2 md:col-span-5 md:col-start-8">
          <span className="label text-midnight/50">AERA · Creative Intelligence</span>
          <p className="text-[13px] leading-snug text-midnight/70">
            DAYOFF é uma marca conceitual criada pela AERA. Não é uma operação comercial. Valores, roteiros e disponibilidade são demonstrativos. Imagens geradas com IA. Logotipo provisório.
          </p>
        </div>
      </footer>
    </section>
  );
}
