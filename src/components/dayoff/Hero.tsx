"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToId, useDayoff } from "@/lib/store";
import { Cta } from "./ui";

/* THE ESCAPE
   O switch OFF é a janela do filme. No topo, a montagem roda dentro da
   pílula. Rolar (ou tocar no botão) desliza o botão para a direita e a
   pílula abre até ocupar a tela. Sem tela de entrada e sem scrolljacking:
   é só o scroll normal da página dirigindo duas variáveis CSS. */
export function Hero() {
  const { openPanel } = useDayoff();
  const root = useRef<HTMLElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const [isOff, setIsOff] = useState(false);

  useEffect(() => {
    const el = root.current, v = video.current;
    if (!el || !v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const portrait = window.matchMedia("(max-width: 767px), (orientation: portrait)").matches;
    v.poster = `/media/hero/hero_${portrait ? "mobile" : "desktop"}_poster.jpg`;
    if (!reduced) {
      v.src = `/media/hero/hero_${portrait ? "mobile" : "desktop"}.mp4`;
      v.play().catch(() => {});
    }

    let ticking = false, off = false, visible = true;
    const update = () => {
      ticking = false;
      const span = el.offsetHeight - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / span)) : 1;
      const p1 = Math.min(1, p / 0.3);
      const p2 = Math.min(1, Math.max(0, (p - 0.22) / 0.68));
      const ease = p2 * p2 * (3 - 2 * p2);
      el.style.setProperty("--p1", p1.toFixed(4));
      el.style.setProperty("--p2", ease.toFixed(4));
      const now = p1 > 0.5;
      if (now !== off) { off = now; setIsOff(now); }
    };
    const onScroll = () => {
      if (!visible || ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (reduced) return;
      if (visible) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toggle = () => {
    const el = root.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const lenis = (window as unknown as { __lenis?: { scrollTo(t: number, o?: object): void } }).__lenis;
    const target = isOff ? 0 : el.offsetTop + span;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else window.scrollTo({ top: target });
  };

  return (
    <section ref={root} id="top" className="hero relative bg-salt" aria-label="Out of office. Into the ocean.">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* montagem exclusiva da hero: 16:9 no desktop, 9:16 no mobile */}
        <div className="hero-media absolute inset-0 bg-midnight bg-cover bg-center bg-[url(/media/hero/hero_mobile_poster.jpg)] md:landscape:bg-[url(/media/hero/hero_desktop_poster.jpg)]">
          <video ref={video} className="h-full w-full object-cover" muted loop playsInline preload="auto" aria-hidden tabIndex={-1} />
          <div className="hero-shade absolute inset-0 bg-gradient-to-b from-midnight/45 via-midnight/5 to-midnight/60" />
        </div>

        {/* o botão do switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isOff}
          aria-label="Modo OFF"
          onClick={toggle}
          className="hero-knob absolute z-20 grid place-items-center rounded-full bg-salt text-midnight shadow-[0_6px_30px_rgba(0,0,0,.28)] transition-colors hover:bg-sunburn hover:text-salt"
        >
          <span className="display text-[clamp(18px,3.4vw,54px)]">{isOff ? "Off" : "Off?"}</span>
        </button>

        <h1 className="pointer-events-none absolute inset-x-0 z-10 h-full">
          <span className="hero-line-1 hero-ink display absolute left-[4.5vw] block text-[15.5vw] md:left-[11vw] md:text-[7.5vw]">
            Out of <br className="md:hidden" />office.
          </span>
          <span className="hero-line-2 hero-ink-accent display absolute right-[4.5vw] block text-right text-[15.5vw] md:right-[11vw] md:text-[7.5vw]">
            Into the <br className="md:hidden" />ocean.
          </span>
        </h1>

        <div className="hero-ink absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 px-[4.5vw] pb-5 md:flex-row md:items-end md:justify-between md:px-8 md:pb-7">
          <p className="max-w-[26ch] text-[17px] font-semibold leading-tight md:text-[20px]">
            Seu melhor dia começa no mar.
          </p>
          <p className="label hidden md:block">Role para desligar ↓</p>
          <div className="flex flex-wrap items-center gap-2">
            <Cta onClick={() => scrollToId("build")}>Monte seu DAYOFF</Cta>
            <button type="button" onClick={() => openPanel("film")} className="label h-12 rounded-full border border-current/50 px-5 hover:bg-salt hover:text-midnight">
              Assista ao filme
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
