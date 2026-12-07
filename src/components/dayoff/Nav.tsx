"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToId, useDayoff } from "@/lib/store";

const NORONHA_LINKS = [
  ["collection", "Coleção"],
  ["journey", "Jornada"],
  ["builder", "Monte a sua"],
  ["supply", "Supply"],
  ["film", "Filme"],
] as const;

const LINKS = [
  ["experience", "Experiência"],
  ["playground", "Playground"],
  ["yacht", "Barco"],
  ["build", "Monte o seu"],
  ["supply", "Supply"],
] as const;

function RioClock({ zone = "America/Sao_Paulo" }: { zone?: string }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: zone });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, [zone]);
  return <span className="tabular-nums">{t || "00:00"}</span>;
}

export function Nav() {
  const { bagCount, openPanel } = useDayoff();
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "/";
  const noronha = path.startsWith("/noronha");
  const hub = path === "/";
  const links = hub ? [] : noronha ? NORONHA_LINKS : LINKS;
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      {/* camada que inverte sobre qualquer fundo */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] text-white mix-blend-difference">
        <div className="flex items-center justify-between px-4 py-4 md:px-8 md:py-5">
          {hub ? (
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }} className="wordmark pointer-events-auto text-[26px] leading-none md:text-[30px]" aria-label="DAYOFF, início">
              DAYOFF
            </a>
          ) : (
            <Link href="/" className="wordmark pointer-events-auto text-[26px] leading-none md:text-[30px]" aria-label="DAYOFF, escolher destino">
              DAYOFF
            </Link>
          )}
          {hub ? (
            <p className="label hidden items-center gap-3 lg:flex">
              <span>Rio de Janeiro</span>
              <RioClock />
              <span aria-hidden className="h-[10px] w-[20px] rounded-full border border-current" />
              <span>Fernando de Noronha</span>
              <RioClock zone="America/Noronha" />
            </p>
          ) : noronha ? (
            <p className="label hidden items-center gap-3 lg:flex">
              <span>Fernando de Noronha</span>
              <RioClock zone="America/Noronha" />
              <span aria-hidden className="h-[10px] w-[20px] rounded-full border border-current" />
              <Link href="/rio-angra" className="pointer-events-auto hover:underline hover:underline-offset-4">Rio · Angra</Link>
            </p>
          ) : (
            <p className="label hidden items-center gap-3 lg:flex">
              <span>Rio de Janeiro</span>
              <RioClock />
              <span aria-hidden className="h-[10px] w-[20px] rounded-full border border-current" />
              <span>Angra dos Reis</span>
            </p>
          )}
          <nav aria-label="Principal" className="pointer-events-auto flex items-center gap-4 md:gap-5">
            <ul className="label hidden items-center gap-5 xl:flex">
              {links.map(([id, name]) => (
                <li key={id}>
                  <button type="button" onClick={() => go(id)} className="label hover:underline hover:underline-offset-4">{name}</button>
                </li>
              ))}
              {hub && (
                <>
                  <li><Link href="/rio-angra" className="label hover:underline hover:underline-offset-4">Rio · Angra</Link></li>
                  <li><Link href="/noronha" className="label hover:underline hover:underline-offset-4">Noronha</Link></li>
                </>
              )}
              {!noronha && !hub && (
                <li>
                  <Link href="/noronha" className="label inline-flex items-center gap-2 rounded-full border border-current px-3 py-1.5 hover:bg-white hover:text-black">
                    Noronha Edition
                  </Link>
                </li>
              )}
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
        <div id="menu" className={`fixed inset-0 z-[70] flex flex-col justify-between p-5 ${noronha ? "bg-acid text-midnight" : "bg-sunburn text-salt"}`} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <div className="flex items-center justify-between">
            <span className="wordmark text-[26px] leading-none">DAYOFF</span>
            <button type="button" className="label" onClick={() => setOpen(false)} autoFocus>Fechar</button>
          </div>
          <ul className="flex flex-col gap-1">
            {links.map(([id, name], i) => (
              <li key={id}>
                <button type="button" onClick={() => go(id)} className="display flex items-baseline gap-3 text-left text-[13vw] leading-[0.95]">
                  {name}
                  <span className="label not-italic opacity-70">0{i + 1}</span>
                </button>
              </li>
            ))}
            {hub && [["/rio-angra", "Rio & Angra"], ["/noronha", "Noronha"]].map(([href, name], i) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)} className="display flex items-baseline gap-3 text-left text-[13vw] leading-[0.95]">
                  {name}
                  <span className="label not-italic opacity-70">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          {noronha ? (
            <p className="label flex flex-wrap items-center justify-between gap-3">
              <span>Noronha Edition · Fernando de Noronha</span>
              <Link href="/rio-angra" onClick={() => setOpen(false)} className="underline underline-offset-4">Rio · Angra</Link>
            </p>
          ) : hub ? (
            <p className="label">Ocean Playground · Choose your water</p>
          ) : (
            <p className="label flex flex-wrap items-center justify-between gap-3">
              <span>Ocean Playground · Rio de Janeiro · Angra dos Reis</span>
              <Link href="/noronha" onClick={() => setOpen(false)} className="rounded-full bg-acid px-3 py-1.5 text-midnight">Noronha Edition</Link>
            </p>
          )}
        </div>
      )}
    </>
  );
}
