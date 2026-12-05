"use client";

import { useEffect, useState } from "react";
import { scrollToId, useDayoff } from "@/lib/store";

const LINKS = [
  ["experience", "Experiência"],
  ["playground", "Playground"],
  ["yacht", "Barco"],
  ["build", "Monte o seu"],
  ["supply", "Supply"],
] as const;

function RioClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t || "00:00"}</span>;
}

export function Nav() {
  const { bagCount, openPanel } = useDayoff();
  const [open, setOpen] = useState(false);
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      {/* camada que inverte sobre qualquer fundo */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] text-white mix-blend-difference">
        <div className="flex items-center justify-between px-4 py-4 md:px-8 md:py-5">
          <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }} className="wordmark pointer-events-auto text-[26px] leading-none md:text-[30px]" aria-label="DAYOFF, início">
            DAYOFF
          </a>
          <p className="label hidden items-center gap-3 lg:flex">
            <span>Rio de Janeiro</span>
            <RioClock />
            <span aria-hidden className="h-[10px] w-[20px] rounded-full border border-current" />
            <span>Angra dos Reis</span>
          </p>
          <nav aria-label="Principal" className="pointer-events-auto flex items-center gap-4 md:gap-5">
            <ul className="label hidden items-center gap-5 xl:flex">
              {LINKS.map(([id, name]) => (
                <li key={id}>
                  <button type="button" onClick={() => go(id)} className="label hover:underline hover:underline-offset-4">{name}</button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => openPanel("bag")} className="label hover:underline hover:underline-offset-4" aria-label={`Sacola, ${bagCount} itens`}>
              <span className="hidden sm:inline">Sacola </span>({bagCount})
            </button>
            <button type="button" onClick={() => setOpen(true)} className="label xl:hidden" aria-expanded={open} aria-controls="menu">
              Menu
            </button>
          </nav>
        </div>
      </header>

      {open && (
        <div id="menu" className="fixed inset-0 z-[70] flex flex-col justify-between bg-sunburn p-5 text-salt" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <div className="flex items-center justify-between">
            <span className="wordmark text-[26px] leading-none">DAYOFF</span>
            <button type="button" className="label" onClick={() => setOpen(false)} autoFocus>Fechar</button>
          </div>
          <ul className="flex flex-col gap-1">
            {LINKS.map(([id, name], i) => (
              <li key={id}>
                <button type="button" onClick={() => go(id)} className="display flex items-baseline gap-3 text-left text-[13vw] leading-[0.95]">
                  {name}
                  <span className="label not-italic opacity-70">0{i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="label">Ocean Playground · Rio de Janeiro · Angra dos Reis</p>
        </div>
      )}
    </>
  );
}
