"use client";

import { useEffect, useRef, useState } from "react";
import { DESTINATIONS } from "@/config/pricing";
import { whatsappUrl } from "@/config/integrations";
import { usePathname } from "next/navigation";
import { productBySku, variantLabel } from "@/config/supply";
import { brl, encodeConfig, formatDate, quoteText, type Group } from "@/lib/quote";
import { scrollToId, useDayoff } from "@/lib/store";
import { Sheet, Stepper, img } from "./ui";
import { ProductArt } from "./Supply";

const GROUPS: Record<Group, string> = {
  base: "Valor base",
  playground: "Ocean Playground",
  food: "Food experience",
  drinks: "Drinks & hospitality",
  celebration: "Celebration",
  supply: "DAYOFF Supply",
};

function Summary() {
  const { config, quote, notify, reset } = useDayoff();
  const [sent, setSent] = useState(false);
  const text = quoteText(config, quote);
  // sempre /rio-angra: o link continua válido quando a raiz virar o hub de destinos
  const link = () => `${window.location.origin}/rio-angra#d=${encodeURIComponent(encodeConfig(config))}`;
  const dest = DESTINATIONS.find((d) => d.id === config.destination)!;
  const groups = (Object.keys(GROUPS) as Group[]).map((g) => ({ g, lines: quote.lines.filter((l) => l.group === g) })).filter((x) => x.lines.length);

  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text}\n\n${link()}`); notify("Orçamento copiado"); }
    catch { notify("Não foi possível copiar"); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Meu DAYOFF", text, url: link() }); } catch { /* cancelado */ } }
    else copy();
  };
  const request = () => {
    const wa = whatsappUrl(text);
    if (wa) window.open(wa, "_blank", "noopener");
    else setSent(true);
  };

  return (
    <div>
      <h3 className="display text-[44px]">Meu<br /><span className="text-sunburn">dayoff.</span></h3>
      <p className="mt-4 text-[15px] font-semibold leading-snug">
        {dest.name} · {formatDate(config.date)} · {quote.guests} convidados
      </p>

      <div className="mt-6">
        {groups.map(({ g, lines }) => (
          <div key={g} className="border-t border-midnight/15 py-4">
            <p className="label text-midnight/55">{GROUPS[g]}</p>
            <ul className="mt-2 grid gap-2">
              {lines.map((l, i) => (
                <li key={i} className="flex items-baseline justify-between gap-4">
                  <span className="text-[15px] font-bold leading-tight">
                    {l.label}
                    <span className="block text-[12px] font-medium text-midnight/55">
                      {l.qty > 1 ? `${l.qty} × ${brl(l.unit)}` : brl(l.unit)}{l.detail ? ` · ${l.detail}` : ""}
                    </span>
                  </span>
                  <span className="text-[15px] font-extrabold tabular-nums">{brl(l.total)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="rounded-[24px] bg-midnight p-5 text-salt">
        <div className="flex items-baseline justify-between gap-4 text-[13px] text-salt/65"><span>Valor base</span><span className="tabular-nums">{brl(quote.base)}</span></div>
        <div className="mt-1 flex items-baseline justify-between gap-4 text-[13px] text-salt/65"><span>Adicionais</span><span className="tabular-nums">{brl(quote.extras)}</span></div>
        <div className="mt-4 flex items-end justify-between gap-4">
          <span className="label">Total estimado</span>
          <span className="display text-[40px] tabular-nums" aria-live="polite">{brl(quote.total)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-4 text-acid"><span className="label">Por convidado</span><span className="text-[17px] font-extrabold tabular-nums">{brl(quote.perGuest)}</span></div>
      </div>

      <p className="mt-3 text-[12px] leading-snug text-midnight/60">
        Valores demonstrativos. DAYOFF é um projeto conceitual da AERA: não há reserva, pagamento nem consulta de disponibilidade.
      </p>

      {sent ? (
        <div className="mt-5 rounded-[24px] bg-acid p-5" role="status">
          <p className="display text-[26px]">Modo demonstração.</p>
          <p className="mt-2 text-[14px] font-medium leading-snug">
            Nada foi enviado e nenhum dado foi coletado. Numa operação real, este pedido seguiria com o resumo acima para o WhatsApp ou o CRM da equipe.
          </p>
        </div>
      ) : (
        <button type="button" onClick={request} className="mt-5 h-14 w-full rounded-full bg-sunburn text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt transition-colors hover:bg-midnight">
          Solicitar meu DAYOFF
        </button>
      )}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Copiar orçamento</button>
        <button type="button" onClick={share} className="label h-12 rounded-full border border-midnight/30 hover:bg-midnight hover:text-salt">Compartilhar</button>
      </div>
      <button type="button" onClick={() => { reset(); setSent(false); notify("Configuração zerada"); }} className="label mt-4 text-midnight/55 underline underline-offset-4 hover:text-sunburn">
        Começar de novo
      </button>
    </div>
  );
}

function Bag() {
  const { bag, setBagQty, openPanel } = useDayoff();
  const noronha = usePathname()?.startsWith("/noronha") ?? false;
  const bagTotal = bag.reduce((s, b) => s + (productBySku(b.sku)?.price ?? 0) * b.qty, 0);
  if (!bag.length)
    return (
      <div className="py-10">
        <h3 className="display text-[40px]">Sacola<br />vazia.</h3>
        <p className="mt-4 max-w-[30ch] text-[15px] leading-snug text-midnight/65">As peças da DAYOFF Supply que você escolher aparecem aqui.</p>
        <button type="button" onClick={() => { openPanel(null); if (document.getElementById("supply")) scrollToId("supply"); else window.location.href = "/rio-angra#supply"; }} className="mt-6 h-12 rounded-full bg-midnight px-6 text-[13px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-sunburn">Ver a coleção</button>
      </div>
    );
  return (
    <div>
      <h3 className="display text-[40px]">Sacola<span className="text-sunburn">.</span></h3>
      <ul className="mt-5">
        {bag.map((b) => {
          const p = productBySku(b.sku)!;
          return (
            <li key={b.sku + b.variant} className="flex items-center gap-4 border-t border-midnight/15 py-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[10px]"><ProductArt p={p} small /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-extrabold leading-tight">{p.name}</p>
                <p className="label mt-1 text-midnight/55">{variantLabel(p, b.variant)} · {brl(p.price)}</p>
              </div>
              <Stepper value={b.qty} min={0} max={99} onChange={(q) => setBagQty(b.sku, b.variant, q)} label={p.name} />
            </li>
          );
        })}
      </ul>
      <div className="flex items-end justify-between border-t border-midnight/15 pt-4">
        <span className="label">Subtotal demonstrativo</span>
        <span className="display text-[32px] tabular-nums">{brl(bagTotal)}</span>
      </div>
      <p className="mt-3 text-[12px] leading-snug text-midnight/60">Sacola demonstrativa, sem checkout. {noronha ? "As peças entram na estimativa da sua jornada." : "As peças já estão somadas ao resumo do seu DAYOFF."}</p>
      {noronha ? (
        <button type="button" onClick={() => { openPanel(null); scrollToId("builder"); }} className="mt-5 h-14 w-full rounded-full bg-midnight text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-ocean">Ver na minha jornada</button>
      ) : (
        <button type="button" onClick={() => openPanel("summary")} className="mt-5 h-14 w-full rounded-full bg-sunburn text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-midnight">Ver no meu DAYOFF</button>
      )}
    </div>
  );
}

function ProductView({ sku }: { sku: string }) {
  const { addToBag, notify } = useDayoff();
  const p = productBySku(sku)!;
  const [variant, setVariant] = useState(p.variants[0].id);
  const [alt, setAlt] = useState(false);
  const [size, setSize] = useState(p.sizes ? p.sizes[Math.min(1, p.sizes.length - 1)] : "");
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px]">
        {alt && p.alt ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(p.alt)} alt={`${p.name}, em uso`} className="h-full w-full object-cover" />
        ) : (
          <ProductArt p={p} variant={variant} />
        )}
        {p.alt && (
          <button type="button" onClick={() => setAlt(!alt)} className="label absolute bottom-3 right-3 rounded-full bg-salt px-4 py-2 text-midnight hover:bg-sunburn hover:text-salt">
            {alt ? "Ver a peça" : "Ver em uso"}
          </button>
        )}
      </div>
      <p className="label mt-5 text-sunburn">{p.drop ?? "DROP 001"} · {p.index}</p>
      <h3 className="display mt-2 text-[40px]">{p.name}</h3>
      <p className="mt-2 text-[15px] font-semibold">{p.kind}</p>
      <p className="mt-1 text-[15px] leading-snug text-midnight/65">{p.line}</p>
      {p.colorway && <p className="label mt-3 text-midnight/60">Cor · {p.colorway}</p>}
      {p.detail && <p className="mt-3 text-[13px] leading-snug text-midnight/60">{p.detail}</p>}
      {p.sizes && (
        <div role="radiogroup" aria-label="Tamanho" className="mt-5 flex items-center gap-2">
          {p.sizes.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={size === s} onClick={() => setSize(s)}
              className={`label h-11 min-w-11 rounded-full border px-3 ${size === s ? "border-midnight bg-midnight text-salt" : "border-midnight/30 hover:border-midnight"}`}>{s}</button>
          ))}
        </div>
      )}
      <div className="mt-5 flex items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Cor" className="flex items-center gap-2">
          {p.variants.map((v) => (
            <button key={v.id} type="button" role="radio" aria-checked={variant === v.id} aria-label={v.name} title={v.name} onClick={() => { setVariant(v.id); setAlt(false); }}
              className={`grid h-11 w-11 place-items-center rounded-full border-2 ${variant === v.id ? "border-midnight" : "border-transparent"}`}>
              <span className="h-7 w-7 rounded-full border border-midnight/20" style={{ background: v.hex }} />
            </button>
          ))}
          <span className="label ml-1">{p.variants.find((v) => v.id === variant)?.name}</span>
        </div>
        <span className="display text-[30px] tabular-nums">{brl(p.price)}</span>
      </div>
      <button type="button" onClick={() => { addToBag(p.sku, size ? `${variant}:${size}` : variant); notify(`${p.name} na sacola`); }} className="mt-5 h-14 w-full rounded-full bg-midnight text-[14px] font-extrabold uppercase tracking-[0.06em] text-salt hover:bg-sunburn">
        Adicionar à sacola
      </button>
      <p className="mt-3 text-[12px] leading-snug text-midnight/60">{p.fit === "contain" ? "Foto conceitual de estúdio gerada com IA, não é produto fabricado. Logotipo provisório. " : ""}Coleção conceitual, preço demonstrativo. Sem checkout nesta fase.</p>
    </div>
  );
}

function Film() {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => { ref.current?.play().catch(() => {}); }, []);
  return (
    <div>
      <video ref={ref} src="/media/film/dayoff_film_preview_v03r2.mp4" poster="/media/film/poster.jpg" controls playsInline preload="metadata" className="aspect-video w-full rounded-[16px] bg-black" />
      <p className="label mt-3 text-salt/55">DAYOFF · Just add water. · Brand film, corte de revisão V03 · 44 s · com som</p>
    </div>
  );
}

export function Panels() {
  const { panel, openPanel, toast } = useDayoff();
  const close = () => openPanel(null);
  const sku = panel && typeof panel === "object" ? panel.product : null;
  return (
    <>
      <Sheet open={panel === "summary"} onClose={close} title="Experience summary"><Summary /></Sheet>
      <Sheet open={panel === "bag"} onClose={close} title="DAYOFF Supply · sacola"><Bag /></Sheet>
      <Sheet open={!!sku} onClose={close} title="DAYOFF Supply">{sku && <ProductView key={sku} sku={sku} />}</Sheet>
      <Sheet open={panel === "film"} onClose={close} title="O filme" center dark><Film /></Sheet>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4">
        {toast && (
          <p className="label flex items-center gap-3 rounded-full bg-acid px-5 py-3 text-midnight shadow-[0_8px_30px_rgba(0,0,0,.25)]">
            <span aria-hidden className="h-2 w-2 rounded-full bg-sunburn" />{toast}
          </p>
        )}
      </div>
    </>
  );
}
