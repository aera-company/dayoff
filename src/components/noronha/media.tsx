"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/* Mídia da Noronha Edition (gerada por `npm run media:noronha`):
   img/   WebP de 1000 px (mobile) e 2000 px (desktop)
   clips/ loops mudos de 3 a 4 s com poster */
export const nimg = (id: string, mobile = false) => `/media/noronha/img/${id}${mobile ? "_m" : ""}.webp`;
export const nclip = (id: string) => `/media/noronha/clips/${id}.mp4`;
export const nposter = (id: string) => `/media/noronha/clips/${id}.jpg`;

export function Pic({
  id, alt, className = "", eager = false, sizes = "100vw",
}: { id: string; alt: string; className?: string; eager?: boolean; sizes?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={nimg(id)}
      srcSet={`${nimg(id, true)} 1000w, ${nimg(id)} 2000w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

/* Loop mudo: só carrega e toca quando está na tela e ativo. Em movimento
   reduzido fica o poster. */
export function Clip({
  id, className = "", active = true, label,
}: { id: string; className?: string; active?: boolean; label?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "160px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (inView && active) {
      if (!el.getAttribute("src")) el.src = nclip(id);
      el.play().catch(() => {});
    } else el.pause();
  }, [inView, active, id, reduced]);

  return (
    <video
      ref={ref}
      className={`h-full w-full object-cover ${className}`}
      poster={nposter(id)}
      muted loop playsInline preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={-1}
    />
  );
}

/* O switch OFF como marca gráfica (não é controle). */
export function OffMark({ className = "", knob = "var(--salt)" }: { className?: string; knob?: string }) {
  return (
    <span aria-hidden className={`relative inline-block h-[1em] w-[1.86em] shrink-0 rounded-full bg-current align-[-0.08em] ${className}`}>
      <span className="absolute right-[0.14em] top-[0.14em] h-[0.72em] w-[0.72em] rounded-full" style={{ background: knob }} />
    </span>
  );
}
