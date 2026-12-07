"use client";

import { useEffect, useRef, useState } from "react";
import { Tag } from "../dayoff/ui";

const SRC = "/media/noronha/film/dayoff_noronha_film.mp4";
const fmt = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;

/* SECTION · THE FILM · player próprio, mínimo.
   O vídeo completo (com som) só é baixado quando o visitante aperta play.
   Controles: tocar, pausar, som, barra de tempo e tela cheia. Teclado: espaço
   e setas quando o player está em foco. */
export function FilmSection() {
  const box = useRef<HTMLDivElement | null>(null);
  const vid = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(41);

  const play = () => {
    const v = vid.current;
    if (!v) return;
    if (!started) { v.src = SRC; setStarted(true); }
    v.play().catch(() => {});
  };
  const toggle = () => (vid.current?.paused ? play() : vid.current?.pause());
  const seek = (x: number) => { const v = vid.current; if (v && started) v.currentTime = Math.min(dur, Math.max(0, x)); };
  const full = () => {
    const v = vid.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.();
  };

  // sai da tela: pausa
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }, { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const key = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
    if (e.key === "ArrowRight") seek(t + 5);
    if (e.key === "ArrowLeft") seek(t - 5);
    if (e.key === "m") setMuted((m) => !m);
    if (e.key === "f") full();
  };

  const ctl = "label h-11 rounded-full border border-salt/40 bg-midnight/50 px-4 backdrop-blur-sm hover:bg-acid hover:text-midnight hover:border-acid";
  return (
    <section id="film" className="on-dark bg-midnight px-4 pb-24 pt-24 text-salt md:px-8 md:pb-36 md:pt-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Tag className="text-acid">The film</Tag>
          <h2 className="display mt-8 text-[15vw] md:text-[8.6vw]">40 seconds<span className="text-acid">.</span><br />A different world<span className="text-acid">.</span></h2>
        </div>
        <p className="label max-w-[36ch] leading-relaxed text-salt/60 md:pb-4 md:text-right">Brand film · Noronha Edition · 41 s · com som · trilha provisória</p>
      </div>

      <div ref={box} tabIndex={0} onKeyDown={key} role="group" aria-label="Player do filme DAYOFF Noronha Edition"
        className="group relative mt-10 aspect-video w-full overflow-hidden rounded-[6px] bg-black md:mt-14">
        <video
          ref={vid} playsInline preload="none" poster="/media/noronha/film/poster.jpg" muted={muted}
          className="h-full w-full object-cover" onClick={toggle}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 41)}
        />
        {!playing && (
          <button type="button" onClick={play} aria-label="Tocar o filme com som" className="absolute inset-0 grid place-items-center bg-midnight/25">
            <span className="flex h-[76px] w-[142px] items-center rounded-full bg-acid p-2 transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] hover:scale-105 md:h-[104px] md:w-[194px] md:p-3">
              <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-midnight md:h-[80px] md:w-[80px]">
                <span aria-hidden className="ml-1 h-0 w-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-acid md:border-y-[13px] md:border-l-[21px]" />
              </span>
              <span className="display flex-1 text-center text-[20px] text-midnight md:text-[28px]">{started ? "Play" : "Play"}</span>
            </span>
          </button>
        )}
        <div className={`absolute inset-x-3 bottom-3 flex items-center gap-2 transition-opacity md:inset-x-5 md:bottom-5 ${started ? "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100" : "pointer-events-none opacity-0"}`}>
          <button type="button" className={ctl} onClick={toggle}>{playing ? "Pausar" : "Tocar"}</button>
          <button type="button" className={ctl} onClick={() => setMuted((m) => !m)} aria-pressed={muted}>{muted ? "Som off" : "Som on"}</button>
          <input type="range" min={0} max={dur} step={0.1} value={t} onChange={(e) => seek(Number(e.target.value))} aria-label="Posição no filme"
            className="nr-range h-11 min-w-0 flex-1" style={{ ["--v" as string]: `${(t / dur) * 100}%` }} />
          <span className="label hidden tabular-nums sm:block">{fmt(t)} / {fmt(dur)}</span>
          <button type="button" className={ctl} onClick={full}>Tela cheia</button>
        </div>
      </div>
      <p className="label mt-4 text-salt/45">Imagens conceituais geradas com IA · não são registros reais da ilha</p>
    </section>
  );
}
