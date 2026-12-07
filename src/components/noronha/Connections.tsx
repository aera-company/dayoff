"use client";

import { PARTNERS } from "@/config/noronha/partners";
import { Parallax, Reveal, Tag } from "../dayoff/ui";
import { Pic } from "./media";

/* SECTION · LOCAL CONNECTIONS · capítulo Ocean Blue.
   Curadoria e hospitalidade. A DAYOFF conecta: não opera os parceiros.
   Nenhuma marca, foto ou instalação de terceiros é exibida sem autorização. */
export function Connections() {
  return (
    <section id="connections" className="on-dark relative overflow-hidden bg-ocean px-4 pb-24 pt-24 text-salt md:px-8 md:pb-36 md:pt-36">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <Reveal><Tag className="text-acid">Local connections</Tag></Reveal>
          <h2 className="display mt-8 text-[14vw] md:text-[7.6vw]">The island<br />knows the<br />island<span className="text-acid">.</span></h2>
          <p className="mt-8 max-w-[26ch] text-[26px] font-extrabold leading-[1.05] tracking-tight md:text-[32px]">Quem mora em Noronha sabe onde, quando e com quem.</p>
          <p className="mt-5 max-w-[44ch] text-[17px] font-medium leading-snug text-salt/80">
            A DAYOFF não opera barcos, cozinhas nem pousadas. Faz a curadoria: junta operadores especializados, casas e anfitriões da ilha numa viagem só, do seu jeito. Na hospitalidade, a parceria é com a Pousada Zé Maria.
          </p>
        </div>
        <Parallax speed={40} className="md:col-span-4 md:col-start-9 md:pt-10">
          <div className="aspect-[4/5] overflow-hidden rounded-[4px]">
            <Pic id="n15" alt="Dois casais rindo à mesa, com peixe na brasa e o mar ao fundo" sizes="(min-width:768px) 32vw, 100vw" />
          </div>
        </Parallax>
      </div>

      <ul className="mt-14 md:mt-20">
        {PARTNERS.map((p, i) => (
          <li key={p.role} className="grid items-baseline gap-2 border-t border-salt/30 py-5 last:border-b md:grid-cols-12 md:gap-6 md:py-6">
            <span className="label text-acid md:col-span-1">0{i + 1}</span>
            <p className="display text-[9vw] md:col-span-4 md:text-[3vw]">{p.role}</p>
            <p className="max-w-[44ch] text-[15px] font-medium leading-snug text-salt/80 md:col-span-5">{p.text}</p>
            <p className="label md:col-span-2 md:text-right">
              {p.status === "confirmado" && p.name
                ? <span className="inline-block rounded-full bg-acid px-3 py-1.5 text-midnight">{p.name}</span>
                : <span className="inline-block rounded-full border border-salt/50 px-3 py-1.5">Parceiro em validação</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="label mt-6 max-w-[70ch] leading-relaxed text-salt/65">A DAYOFF conecta, os parceiros operam. Os demais nomes e as experiências exclusivas entram aqui quando cada parceiro autorizar.</p>
    </section>
  );
}
