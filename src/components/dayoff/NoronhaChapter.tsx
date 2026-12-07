"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Parallax, Tag } from "./ui";

/* Capítulo da home: o lançamento de uma edição especial.
   Ruptura Acid Sun dentro da página Rio e Angra, com um vídeo curto derivado
   do filme de Noronha. Não toca no configurador nem nas outras seções. */
export function NoronhaChapter() {
  const vid = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = vid.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!el.getAttribute("src")) el.src = "/media/noronha/hero/hero_desktop.mp4";
        el.play().catch(() => {});
      } else el.pause();
    }, { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <section id="noronha" className="relative overflow-hidden bg-acid px-4 pb-16 pt-20 text-midnight md:px-8 md:pb-24 md:pt-32" aria-label="DAYOFF Noronha Edition">
      <div className="flex items-start justify-between gap-6">
        <Tag>Edição especial · Fernando de Noronha</Tag>
        <p className="label hidden text-right md:block">03°51′S 32°25′W<br />Premium island adventure</p>
      </div>

      <h2 className="display mt-8 text-[12.2vw] md:mt-10 md:text-[11.6vw]">Same freedom<span className="text-ocean">.</span><br />New territory<span className="text-ocean">.</span></h2>

      <div className="mt-8 grid gap-6 md:mt-12 md:grid-cols-12 md:gap-6">
        <Link href="/noronha" aria-label="Explore a Noronha Edition" className="group relative block aspect-[4/5] overflow-hidden rounded-[6px] bg-midnight md:col-span-8 md:aspect-[16/9]">
          <video ref={vid} muted loop playsInline preload="none" poster="/media/noronha/hero/hero_desktop_poster.jpg" aria-hidden tabIndex={-1} className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]" />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-transparent" />
          <p className="display absolute bottom-5 left-5 right-5 text-[9vw] text-salt md:bottom-7 md:left-7 md:text-[4.2vw]">
            Go wild<span className="text-acid">.</span> Feel free<span className="text-acid">.</span>
          </p>
        </Link>

        <div className="flex flex-col justify-between gap-8 md:col-span-4">
          <Parallax speed={30} className="hidden md:block">
            <div className="ml-auto aspect-[3/4] w-[70%] overflow-hidden rounded-[6px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/noronha/img/n09_m.webp" alt="Mergulhadora em apneia sob os feixes de sol" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </Parallax>
          <div>
            <p className="wordmark text-[9vw] leading-[0.9] md:text-[2.6vw]">DAYOFF · Noronha Edition</p>
            <p className="mt-4 max-w-[34ch] text-[17px] font-semibold leading-snug">
              A mesma liberdade, em outro mar. Mergulho, canoa havaiana, trilhas e a mesa da ilha, numa jornada que você monta.
            </p>
            <Link href="/noronha" className="group mt-6 inline-flex h-12 w-fit items-center gap-3 rounded-full bg-midnight pl-6 pr-2 text-[13px] font-extrabold uppercase tracking-[0.06em] text-salt transition-colors duration-300 hover:bg-ocean">
              Explore Noronha
              <span aria-hidden className="h-8 w-8 rounded-full bg-acid transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:scale-[.82]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
