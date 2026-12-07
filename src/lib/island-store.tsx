"use client";

/* Estado da jornada da /noronha. Separado do DayoffProvider para não
   misturar com o configurador do barco (Rio e Angra). Persiste no
   navegador (localStorage) e aceita link compartilhado (#j=). Nenhum dado
   pessoal é coletado ou enviado. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { productBySku } from "@/config/supply";
import { DEFAULT_JOURNEY, decodeJourney, encodeJourney, nextDayFor, planIsland, quoteIsland, sanitizeJourney, type IslandQuote, type Journey, type Plan } from "./island";
import { useDayoff } from "./store";

const KEY = "dayoff.noronha.journey.v1";

type Ctx = {
  journey: Journey;
  plan: Plan;
  quote: IslandQuote;
  patch: (p: Partial<Journey>) => void;
  setPeople: (id: string, n: number) => void;
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  move: (id: string, dir: -1 | 1) => void;
  canMove: (id: string, dir: -1 | 1) => boolean;
  reset: () => void;
  focus: string | null;              // última atividade tocada: a imagem do builder responde a ela
  setFocus: (id: string | null) => void;
};

const IslandContext = createContext<Ctx | null>(null);

export function IslandProvider({ children }: { children: React.ReactNode }) {
  const { bag } = useDayoff();
  const [journey, setJourney] = useState<Journey>(DEFAULT_JOURNEY);
  const [ready, setReady] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/j=([^&]+)/);
      const j = m ? decodeJourney(decodeURIComponent(m[1])) : null;
      if (j) setJourney(j);
      return !!j;
    };
    // restaura depois da hidratação (link compartilhado tem prioridade sobre o que ficou salvo)
    const id = window.setTimeout(() => {
      if (!fromHash()) {
        try {
          const saved = window.localStorage.getItem(KEY);
          const j = saved ? decodeJourney(saved) : null;
          if (j) setJourney(j);
        } catch { /* sem armazenamento: segue com o padrão */ }
      }
      setReady(true);
    }, 0);
    window.addEventListener("hashchange", fromHash);
    return () => { window.clearTimeout(id); window.removeEventListener("hashchange", fromHash); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(KEY, encodeJourney(journey)); } catch { /* ignora */ }
  }, [journey, ready]);

  const patch = useCallback((p: Partial<Journey>) => setJourney((j) => sanitizeJourney({ ...j, ...p })), []);
  const setPeople = useCallback((id: string, n: number) => {
    setFocus(id);
    setJourney((j) => sanitizeJourney({ ...j, picks: { ...j.picks, [id]: n } }));
  }, []);
  const toggle = useCallback((id: string) => {
    setFocus(id);
    setJourney((j) => sanitizeJourney({ ...j, picks: { ...j.picks, [id]: j.picks[id] ? 0 : j.people } }));
  }, []);
  const reset = useCallback(() => { setJourney(DEFAULT_JOURNEY); setFocus(null); }, []);

  const plan = useMemo(() => planIsland(journey), [journey]);
  const supply = useMemo(() => bag.reduce((s, b) => s + (productBySku(b.sku)?.price ?? 0) * b.qty, 0), [bag]);
  const quote = useMemo(() => quoteIsland(journey, plan, supply), [journey, plan, supply]);

  const move = useCallback((id: string, dir: -1 | 1) => {
    setJourney((j) => {
      const to = nextDayFor(j, planIsland(j), id, dir);
      return to === null ? j : sanitizeJourney({ ...j, pin: { ...j.pin, [id]: to } });
    });
  }, []);
  const canMove = useCallback((id: string, dir: -1 | 1) => nextDayFor(journey, plan, id, dir) !== null, [journey, plan]);
  const has = useCallback((id: string) => !!journey.picks[id], [journey]);

  return (
    <IslandContext.Provider value={{ journey, plan, quote, patch, setPeople, toggle, has, move, canMove, reset, focus, setFocus }}>
      {children}
    </IslandContext.Provider>
  );
}

export function useIsland(): Ctx {
  const c = useContext(IslandContext);
  if (!c) throw new Error("useIsland fora do IslandProvider");
  return c;
}
