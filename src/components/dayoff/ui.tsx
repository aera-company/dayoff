"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export const img = (id: string) => (id.startsWith("/") ? id : `/media/img/${id}.webp`);
export const clip = (id: string) => `/media/clips/${id}.mp4`;
export const clipPoster = (id: string) => `/media/clips/${id}.jpg`;

export function useMediaQuery(q: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return m;
}

/* Vídeo curto, mudo, em loop. Só carrega e toca quando entra na tela;
   pausa ao sair. Em reduced-motion fica só o poster. */
export function LoopVideo({
  id, className = "", active = true, label,
}: { id: string; className?: string; active?: boolean; label?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (inView && active) {
      if (!el.src) el.src = clip(id);
      el.play().catch(() => {});
    } else el.pause();
  }, [inView, active, id, reduced]);

  return (
    <video
      ref={ref}
      className={`h-full w-full object-cover ${className}`}
      poster={clipPoster(id)}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={-1}
    />
  );
}

/* O switch da marca como controle. Liga sempre para a direita. */
export function Switch({
  on, onChange, label, size = "md", tone = "sunburn",
}: { on: boolean; onChange: (v: boolean) => void; label: string; size?: "sm" | "md" | "lg"; tone?: "sunburn" | "salt" | "acid" }) {
  const dim = size === "lg" ? { w: 84, h: 44 } : size === "sm" ? { w: 40, h: 22 } : { w: 56, h: 30 };
  const pad = size === "sm" ? 3 : 4;
  const knob = dim.h - pad * 2;
  const onColor = tone === "salt" ? "var(--salt)" : tone === "acid" ? "var(--acid)" : "var(--sunburn)";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative shrink-0 rounded-full transition-colors duration-300"
      style={{ width: dim.w, height: dim.h, background: on ? onColor : "color-mix(in srgb, currentColor 22%, transparent)" }}
    >
      <span
        className="absolute rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]"
        style={{
          width: knob, height: knob, top: pad, left: pad,
          background: on && tone === "salt" ? "var(--sunburn)" : on && tone === "acid" ? "var(--midnight)" : "var(--salt)",
          transform: `translateX(${on ? dim.w - knob - pad * 2 : 0}px)`,
          boxShadow: "0 1px 3px rgba(0,0,0,.25)",
        }}
      />
    </button>
  );
}

/* Rótulo do sistema: um mini switch seguido do texto em mono. */
export function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`label inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden className="relative inline-block h-[10px] w-[20px] rounded-full bg-current">
        <span className="absolute right-[2px] top-[2px] h-[6px] w-[6px] rounded-full bg-salt mix-blend-difference" />
      </span>
      {children}
    </span>
  );
}

export function Stepper({
  value, min, max, onChange, label,
}: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  const btn = "grid h-11 w-11 place-items-center rounded-full border border-current/30 text-xl leading-none transition-colors hover:bg-salt hover:text-midnight disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-current";
  return (
    <div className="flex items-center gap-3" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Menos: ${label}`}>−</button>
      <span className="display w-10 text-center text-3xl tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Mais: ${label}`}>+</button>
    </div>
  );
}

/* Deslocamento vertical leve ligado ao scroll (desligado no mobile e em reduced-motion). */
export function Parallax({ children, speed = 40, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const desktop = useMediaQuery("(min-width: 768px)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={ref} className={className} style={{ y: reduced || !desktop ? 0 : y }}>
      {children}
    </motion.div>
  );
}

export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

/* Painel: lateral no desktop, folha de baixo no mobile; `center` para o filme. */
export function Sheet({
  open, onClose, title, children, center = false, dark = false,
}: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; center?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const desktop = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button, a[href], input, video, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const id = window.setTimeout(() => ref.current?.querySelector<HTMLElement>("[data-close]")?.focus(), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(id);
      prev?.focus?.();
    };
  }, [open, onClose]);

  const from = center ? { opacity: 0, scale: 0.96 } : desktop ? { x: "100%" } : { y: "100%" };
  const to = center ? { opacity: 1, scale: 1 } : desktop ? { x: 0 } : { y: 0 };
  const shape = center
    ? "inset-0 m-auto h-fit max-h-[92svh] w-[min(1200px,94vw)] rounded-[28px]"
    : "bottom-0 right-0 max-h-[90svh] w-full rounded-t-[28px] md:top-0 md:max-h-none md:h-full md:w-[min(520px,92vw)] md:rounded-none md:rounded-l-[28px]";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.button
            type="button"
            aria-label="Fechar"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full cursor-default bg-midnight/60"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-lenis-prevent
            className={`absolute flex flex-col overflow-hidden ${shape} ${dark ? "on-dark bg-midnight text-salt" : "bg-salt text-midnight"}`}
            initial={from} animate={to} exit={from}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 md:px-7 md:pt-7">
              <Tag>{title}</Tag>
              <button type="button" data-close onClick={onClose} className="label rounded-full border border-current/30 px-4 py-2 hover:bg-sunburn hover:text-salt hover:border-sunburn">
                Fechar
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-7 md:pb-8">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Cta({
  children, onClick, tone = "sunburn", className = "",
}: { children: React.ReactNode; onClick?: () => void; tone?: "sunburn" | "salt" | "midnight" | "ghost" | "acid"; className?: string }) {
  const tones = {
    acid: "bg-acid text-midnight hover:bg-salt",
    sunburn: "bg-sunburn text-salt hover:bg-midnight",
    salt: "bg-salt text-midnight hover:bg-sunburn hover:text-salt",
    midnight: "bg-midnight text-salt hover:bg-sunburn",
    ghost: "border border-current/40 hover:bg-salt hover:text-midnight hover:border-salt",
  } as const;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex h-12 w-fit items-center gap-3 rounded-full pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-300 ${tones[tone]} ${className}`}
    >
      {children}
      <span aria-hidden className="h-8 w-8 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:scale-[.82]" />
    </button>
  );
}
