"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/store";
import { Cta } from "../dayoff/ui";
import { Clip } from "./media";

/* FINAL CHAPTER · o pôr do sol e a assinatura Acid Sun.
   O switch da assinatura liga sozinho quando o bloco entra na tela. */
export function NoronhaFinal() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setOn(true); }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="final" className="relative">
      <div className="on-dark relative min-h-[100svh] overflow-hidden bg-midnight text-salt">
        <Clip id="golden-hours" className="absolute inset-0" label="Barco passando diante do Morro Dois Irmãos no pôr do sol" />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/40 via-transparent to-midnight/85" />
        <div className="relative flex min-h-[100svh] flex-col justify-end px-4 pb-10 pt-28 md:px-8 md:pb-14">
          <h2 className="display text-[19vw] md:text-[12.4vw]">Go wild<span className="text-acid">.</span><br />Feel free<span className="text-acid">.</span></h2>
          <div className="mt-8 flex flex-col gap-5 border-t border-salt/30 pt-5 md:flex-row md:items-center md:justify-between">
            <p className="text-[22px] font-semibold leading-tight md:text-[26px]">Noronha espera por você.</p>
            <Cta tone="acid" onClick={() => scrollToId("builder")}>Build your island escape</Cta>
          </div>
        </div>
      </div>

      <div ref={ref} className="bg-acid px-4 py-16 text-midnight md:px-8 md:py-24">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-[3vw]">
          <span aria-hidden className="relative block h-[14vw] w-[26vw] shrink-0 rounded-full bg-midnight md:h-[7.2vw] md:w-[13.4vw]">
            <span className={`absolute top-[12%] aspect-square h-[76%] rounded-full bg-acid transition-[left] duration-700 ease-[cubic-bezier(.3,1.4,.5,1)] ${on ? "left-[52%]" : "left-[6%]"}`} />
          </span>
          <p className="wordmark text-[22vw] leading-[0.8] md:text-[14vw]">DAYOFF.</p>
        </div>
        <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-12">
          <p className="display text-[8vw] md:col-span-6 md:text-[3.4vw]">Noronha Edition<br />Just add water.</p>
          <div className="grid content-end gap-2 md:col-span-3">
            <span className="label text-midnight/55">Mesmo universo</span>
            <Link href="/rio-angra" className="text-[20px] font-extrabold leading-tight underline underline-offset-4 hover:text-ocean">Rio de Janeiro e Angra dos Reis</Link>
            <span className="label">Ocean Playground</span>
          </div>
          <div className="grid content-end gap-2 md:col-span-3">
            <span className="label text-midnight/55">AERA · Creative Intelligence</span>
            <p className="text-[13px] leading-snug text-midnight/75">
              DAYOFF é uma marca conceitual criada pela AERA. Não é uma operação comercial. Roteiros, valores e disponibilidade são ilustrativos. Imagens geradas com IA. Logotipo provisório.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
