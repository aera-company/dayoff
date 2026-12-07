"use client";

import { Parallax, Reveal, Tag } from "../dayoff/ui";
import { Clip, Pic } from "./media";

/* SECTION 02 · BEYOND THE ORDINARY · capítulo Salt, editorial.
   Vende a atitude, não a lista de serviços. Fotos em três escalas, um vídeo
   curto e a tipografia atravessando a composição. */
export function Beyond() {
  return (
    <section id="beyond" className="relative overflow-hidden bg-salt px-4 pb-24 pt-24 text-midnight md:px-8 md:pb-40 md:pt-36">
      <Reveal><Tag className="text-ocean">Beyond the ordinary</Tag></Reveal>

      <h2 className="display relative z-10 mt-8 text-[11.2vw] md:mt-10 md:text-[8.6vw]">
        Not just a<br />destination<span className="text-ocean">.</span>
      </h2>

      <div className="mt-10 grid gap-6 md:mt-0 md:grid-cols-12 md:gap-6">
        <Parallax speed={50} className="md:col-span-5 md:col-start-1 md:-mt-[3vw]">
          <div className="aspect-[4/5] overflow-hidden rounded-[4px]">
            <Pic id="n19" alt="Retrato de uma das viajantes, de óculos escuros e camisa de linho, contra o céu" sizes="(min-width:768px) 42vw, 100vw" />
          </div>
          <p className="label mt-3 text-midnight/55">[01] Quatro pessoas, dois casais, uma ilha</p>
        </Parallax>

        <div className="md:col-span-6 md:col-start-7 md:pt-[6vw]">
          <h2 className="display text-[11vw] text-ocean md:text-[6.2vw]" aria-hidden={false}>
            A different<br />state of mind.
          </h2>
          <p className="mt-8 max-w-[24ch] text-[26px] font-extrabold leading-[1.05] tracking-tight md:text-[34px]">
            Existe Noronha. E existe a sua maneira de viver Noronha.
          </p>
          <p className="mt-5 max-w-[42ch] text-[17px] font-medium leading-snug text-midnight/75">
            Do primeiro mergulho ao último brinde, a DAYOFF conecta experiências, lugares e pessoas para criar uma viagem com a sua identidade.
          </p>

          <div className="mt-10 grid grid-cols-5 gap-3 md:mt-14 md:gap-5">
            <Parallax speed={-30} className="col-span-3">
              <div className="aspect-[16/10] overflow-hidden rounded-[4px] bg-midnight">
                <Clip id="irmaos" label="Casal no mirante apontando para o Morro Dois Irmãos" />
              </div>
              <p className="label mt-3 text-midnight/55">[02] Dois Irmãos, do mirante</p>
            </Parallax>
            <Parallax speed={30} className="col-span-2 pt-10 md:pt-24">
              <div className="aspect-[3/4] overflow-hidden rounded-[4px]">
                <Pic id="n35" alt="Mulher boiando de olhos fechados, com a ilha ao fundo" sizes="(min-width:768px) 18vw, 40vw" />
              </div>
              <p className="label mt-3 text-midnight/55">[03] Sem pressa</p>
            </Parallax>
          </div>
        </div>
      </div>

      <ul className="label mt-16 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-midnight/20 pt-5 md:mt-24 md:grid-cols-7">
        {["Natureza", "Aventura", "Exploração", "Gastronomia", "Conexão humana", "Sofisticação", "Liberdade"].map((w, i) => (
          <li key={w} className="flex items-baseline gap-2"><span className="text-ocean">0{i + 1}</span>{w}</li>
        ))}
      </ul>
    </section>
  );
}
