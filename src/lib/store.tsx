"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { productBySku } from "@/config/supply";
import { computeQuote, decodeConfig, DEFAULT_CONFIG, encodeConfig, sanitize, type BagItem, type Config, type Quote } from "./quote";

/* Estado salvo no navegador: o configurador de Rio e Angra e a sacola
   (uma só para o site). Noronha guarda a própria jornada em island-store. */
const KEY_CONFIG = "dayoff.rio-angra.v1";
const KEY_BAG = "dayoff.bag.v1";

type State = { config: Config; bag: BagItem[] };
type Action =
  | { type: "patch"; patch: Partial<Config> }
  | { type: "load"; config: Config }
  | { type: "bag-add"; sku: string; variant: string }
  | { type: "bag-qty"; sku: string; variant: string; qty: number }
  | { type: "restore"; config: Config | null; bag: BagItem[] }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "patch":
      return { ...s, config: sanitize({ ...s.config, ...a.patch }) };
    case "load":
      return { ...s, config: sanitize(a.config) };
    case "bag-add": {
      const i = s.bag.findIndex((b) => b.sku === a.sku && b.variant === a.variant);
      if (i < 0) return { ...s, bag: [...s.bag, { sku: a.sku, variant: a.variant, qty: 1 }] };
      return { ...s, bag: s.bag.map((b, k) => (k === i ? { ...b, qty: Math.min(99, b.qty + 1) } : b)) };
    }
    case "bag-qty":
      return {
        ...s,
        bag: s.bag
          .map((b) => (b.sku === a.sku && b.variant === a.variant ? { ...b, qty: a.qty } : b))
          .filter((b) => b.qty > 0),
      };
    case "restore":
      return { config: a.config ? sanitize(a.config) : s.config, bag: a.bag.length ? a.bag : s.bag };
    case "reset":
      return { config: DEFAULT_CONFIG, bag: [] };
  }
}

export type Panel = null | "summary" | "bag" | "film" | { product: string };

type Ctx = {
  config: Config;
  bag: BagItem[];
  bagCount: number;
  quote: Quote;
  patch: (p: Partial<Config>) => void;
  addToBag: (sku: string, variant: string) => void;
  setBagQty: (sku: string, variant: string, qty: number) => void;
  reset: () => void;
  panel: Panel;
  openPanel: (p: Panel) => void;
  toast: string | null;
  notify: (msg: string) => void;
};

const DayoffContext = createContext<Ctx | null>(null);

export function DayoffProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { config: DEFAULT_CONFIG, bag: [] });
  const [panel, setPanel] = useState<Panel>(null);
  const [toast, setToast] = useState<string | null>(null);

  // link compartilhado: #d=<estado>
  useEffect(() => {
    const load = () => {
      const m = window.location.hash.match(/d=([^&]+)/);
      if (!m) return;
      const c = decodeConfig(decodeURIComponent(m[1]));
      if (c) dispatch({ type: "load", config: c });
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  // restaura o que ficou salvo (o link compartilhado #d= tem prioridade sobre o configurador)
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const hasLink = /[#&]d=/.test(window.location.hash);
        const c = !hasLink ? window.localStorage.getItem(KEY_CONFIG) : null;
        const b = JSON.parse(window.localStorage.getItem(KEY_BAG) || "[]") as BagItem[];
        const bag = Array.isArray(b) ? b.filter((x) => { const p = x && productBySku(x.sku); return !!p && x.qty > 0 && p.variants.some((v) => v.id === String(x.variant).split(":")[0]); }).map((x) => ({ sku: x.sku, variant: productBySku(x.sku)!.sizes ? String(x.variant) : String(x.variant).split(":")[0], qty: Math.min(99, Math.round(x.qty)) })) : [];
        dispatch({ type: "restore", config: c ? decodeConfig(c) : null, bag });
      } catch { /* sem armazenamento */ }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY_CONFIG, encodeConfig(state.config));
      window.localStorage.setItem(KEY_BAG, JSON.stringify(state.bag));
    } catch { /* ignora */ }
  }, [state, ready]);

  // trava o scroll da página enquanto um painel está aberto
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (panel) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [panel]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const patch = useCallback((p: Partial<Config>) => dispatch({ type: "patch", patch: p }), []);
  const addToBag = useCallback((sku: string, variant: string) => dispatch({ type: "bag-add", sku, variant }), []);
  const setBagQty = useCallback((sku: string, variant: string, qty: number) => dispatch({ type: "bag-qty", sku, variant, qty }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  const quote = useMemo(() => computeQuote(state.config, state.bag), [state]);
  const bagCount = useMemo(() => state.bag.reduce((s, b) => s + b.qty, 0), [state.bag]);

  const value: Ctx = {
    config: state.config, bag: state.bag, bagCount, quote, patch, addToBag, setBagQty, reset,
    panel, openPanel: setPanel, toast, notify: setToast,
  };
  return <DayoffContext.Provider value={value}>{children}</DayoffContext.Provider>;
}

export function useDayoff(): Ctx {
  const c = useContext(DayoffContext);
  if (!c) throw new Error("useDayoff fora do DayoffProvider");
  return c;
}

export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo(t: HTMLElement | number, o?: object): void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "auto" });
}
