"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEST_ORDER, DESTINATIONS, type DestId } from "@/config/destinations";
import { scrollToId, useDayoff } from "@/lib/store";

/* Navegação global da DAYOFF, a mesma em todas as páginas.
   Esquerda: DAYOFF (volta para a home global). Centro: o switch de destinos,
   a bolinha fica do lado da página atual e um toque troca de destino (cada
   destino guarda o próprio estado). Direita: seções da página, Supply, About
   e a sacola, que é uma só para o site inteiro. */

const SECTIONS: Record<DestId, readonly (readonly [string, string])[]> = {
  "rio-angra": [["experience", "Experiência"], ["playground", "Playground"], ["yacht", "Barco"], ["build", "Monte o seu"], ["supply", "Supply"]],
  noronha: [["collection", "Coleção"], ["journey", "Jornada"], ["builder", "Monte a sua"], ["supply", "Supply"], ["film", "Filme"]],
};

function where(path: string): DestId | "home" | "supply" {
  if (path.startsWith("/rio-angra")) return "rio-angra";
  if (path.startsWith("/noronha")) return "noronha";
  if (path.startsWith("/supply")) return "supply";
  return "home";
}

/* O switch como navegação: [Rio & Angra (o) Noronha]. */
function DestSwitch({ at, onPick }: { at: ReturnType<typeof where>; onPick?: () => void }) {
  const pos = at === "rio-angra" ? "left-[3px]" : at === "noronha" ? "left-[23px]" : "left-[13px]";
  return (
    <nav aria-label="Destinos" className="pointer-events-auto flex items-center gap-3">
      <Link href="/rio-angra" onClick={onPick} aria-current={at === "rio-angra" ? "page" : undefined}
        className={`label transition-opacity hover:opacity-100 ${at === "rio-angra" ? "opacity-100" : "opacity-60"}`}>{DESTINATIONS["rio-angra"].short}</Link>
      <span aria-hidden className="relative block h-[20px] w-[40px] rounded-full border border-current">
        <span className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-current transition-[left] duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] ${pos}`} />
      </span>
      <Link href="/noronha" onClick={onPick} aria-current={at === "noronha" ? "page" : undefined}
        className={`label transition-opacity hover:opacity-100 ${at === "noronha" ? "opacity-100" : "opacity-60"}`}>{DESTINATIONS.noronha.short}</Link>
    </nav>
  );
}

export function Nav() {
  const { bagCount, openPanel } = useDayoff();
  const [open, setOpen] = useState(false);
  const at = where(usePathname() ?? "/");
  const dest = at === "rio-angra" || at === "noronha" ? at : null;
  const links = dest ? SECTIONS[dest] : [];
  const go = (id: string) => { setOpen(false); scrollToId(id); };
  const menuTone = at === "noronha" ? "bg-acid text-midnight" : at === "rio-angra" ? "bg-sunburn text-salt" : "bg-midnight text-salt";
  const big = "display flex items-baseline gap-3 text-left text-[12vw] leading-[0.95] md:text-[6vw]";

  return (
    <>
      {/* camada que inverte sobre qualquer fundo */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] text-white mix-blend-difference">
        <div className="flex items-center justify-between gap-6 px-4 py-4 md:px-8 md:py-5">
          {at === "home" ? (
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }} className="wordmark pointer-events-auto text-[26px] leading-none md:text-[30px]" aria-label="DAYOFF, início">
              DAYOFF
            </a>
          ) : (
            <Link href="/" className="wordmark pointer-events-auto text-[26px] leading-none md:text-[30px]" aria-label="DAYOFF, escolher destino">
              DAYOFF
            </Link>
          )}

          <div className="hidden lg:block"><DestSwitch at={at} /></div>

          <nav aria-label="Principal" className="pointer-events-auto flex items-center gap-4 md:gap-5">
            <ul className="label hidden items-center gap-5 xl:flex">
              {links.filter(([id]) => id !== "supply").map(([id, name]) => (
                <li key={id}>
                  <button type="button" onClick={() => go(id)} className="label hover:underline hover:underline-offset-4">{name}</button>
                </li>
              ))}
              <li><Link href="/supply" className="label hover:underline hover:underline-offset-4" aria-current={at === "supply" ? "page" : undefined}>Supply</Link></li>
              <li><Link href="/#about" className="label hover:underline hover:underline-offset-4">About</Link></li>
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
        <div id="menu" className={`fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto p-5 md:p-8 ${menuTone}`} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <div className="flex items-center justify-between">
            <Link href="/" onClick={() => setOpen(false)} className="wordmark text-[26px] leading-none">DAYOFF</Link>
            <button type="button" className="label" onClick={() => setOpen(false)} autoFocus>Fechar</button>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <div>
              <p className="label opacity-70">Destinations</p>
              <ul className="mt-3 flex flex-col gap-1">
                {DEST_ORDER.map((id, i) => (
                  <li key={id}>
                    <Link href={DESTINATIONS[id].href} onClick={() => setOpen(false)} className={big} aria-current={at === id ? "page" : undefined}>
                      {DESTINATIONS[id].short}
                      <span className="label not-italic opacity-70">0{i + 1}{at === id ? " · aqui" : ""}</span>
                    </Link>
                  </li>
                ))}
                <li><Link href="/supply" onClick={() => setOpen(false)} className={big}>Supply</Link></li>
                <li><Link href="/#about" onClick={() => setOpen(false)} className={big}>About</Link></li>
              </ul>
            </div>
            {links.length > 0 && (
              <div>
                <p className="label opacity-70">Nesta página</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {links.map(([id, name], i) => (
                    <li key={id}>
                      <button type="button" onClick={() => go(id)} className="flex items-baseline gap-3 text-left text-[28px] font-extrabold leading-tight tracking-tight md:text-[36px]">
                        {name}<span className="label opacity-70">0{i + 1}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <p className="label mt-10 opacity-80">DAYOFF · Choose your escape · Just add water.</p>
        </div>
      )}
    </>
  );
}
