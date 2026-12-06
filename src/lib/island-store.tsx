"use client";

/* Estado da jornada da /noronha. Fica fora do DayoffProvider para não
   misturar com o configurador do barco (Rio e Angra). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ExpId } from "@/config/noronha/experiences";
import {
  DEFAULT_JOURNEY, decodeJourney, planIsland, quoteIsland, sanitizeJourney,
  type IslandQuote, type Journey, type Plan,
} from "./island";

type Ctx = {
  journey: Journey;
  plan: Plan;
  quote: IslandQuote;
  patch: (p: Partial<Journey>) => void;
  setPick: (id: ExpId, n: number) => void;
  toggle: (id: ExpId) => void;
  reset: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const IslandContext = createContext<Ctx | null>(null);

export function IslandProvider({ children }: { children: React.ReactNode }) {
  const [journey, setJourney] = useState<Journey>(DEFAULT_JOURNEY);
  const [open, setOpen] = useState(false);

  // link compartilhado: #j=<estado>
  useEffect(() => {
    const load = () => {
      const m = window.location.hash.match(/j=([^&]+)/);
      if (!m) return;
      const j = decodeJourney(decodeURIComponent(m[1]));
      if (j) setJourney(j);
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  // trava a rolagem com o painel aberto (mesmo comportamento dos painéis da home)
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (open) { lenis?.stop(); document.documentElement.style.overflow = "hidden"; }
    else { lenis?.start(); document.documentElement.style.overflow = ""; }
  }, [open]);

  const patch = useCallback((p: Partial<Journey>) => setJourney((j) => sanitizeJourney({ ...j, ...p })), []);
  const setPick = useCallback((id: ExpId, n: number) => setJourney((j) => sanitizeJourney({ ...j, picks: { ...j.picks, [id]: n } })), []);
  const toggle = useCallback((id: ExpId) => setJourney((j) => sanitizeJourney({ ...j, picks: { ...j.picks, [id]: j.picks[id] ? 0 : 1 } })), []);
  const reset = useCallback(() => setJourney(DEFAULT_JOURNEY), []);

  const plan = useMemo(() => planIsland(journey), [journey]);
  const quote = useMemo(() => quoteIsland(journey, plan), [journey, plan]);

  return (
    <IslandContext.Provider value={{ journey, plan, quote, patch, setPick, toggle, reset, open, setOpen }}>
      {children}
    </IslandContext.Provider>
  );
}

export function useIsland(): Ctx {
  const c = useContext(IslandContext);
  if (!c) throw new Error("useIsland fora do IslandProvider");
  return c;
}
