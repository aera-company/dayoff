"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";

type Props = { children: React.ReactNode };

export function SmoothScrollProvider({ children }: Props) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Respeita prefers-reduced-motion: sem suavização de scroll.
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.2,
      smoothWheel: true,
      syncTouch: false, // Safari-safe: evita stutter no iOS
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    // A altura da página muda sem o Lenis perceber (troca de rota no cliente,
    // seções que crescem, imagens que carregam). Sem isto, ao entrar num
    // destino pela home, a rolagem ficava presa na altura da home.
    const ro = new ResizeObserver(() => lenis.resize());
    ro.observe(document.body);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      lenis.destroy();
      (window as unknown as { __lenis?: Lenis }).__lenis = undefined;
      lenisRef.current = null;
    };
  }, []);

  // troca de página: recalcula a altura e começa do topo (ou da âncora)
  const path = usePathname();
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.resize();
    if (!window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });
    const id = window.setTimeout(() => lenis.resize(), 400);
    return () => window.clearTimeout(id);
  }, [path]);

  // reducedMotion="user" → o Framer respeita prefers-reduced-motion
  // automaticamente em todos os reveals/hover.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
