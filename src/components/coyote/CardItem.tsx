import { Check, ShieldCheck, MessageCircle, Package } from "lucide-react";
import { BRAND, whatsappLink } from "@/lib/coyote";
import type { ProductRecord } from "@/lib/products";

const toneClasses: Record<ProductRecord["tone"], string> = {
  red: "bg-gradient-to-br from-[#ff2a1f] via-[#c40d0d] to-[#5c0404]",
  crimson: "bg-gradient-to-br from-[#e01331] via-[#9c0a22] to-[#3d0410]",
  steel: "bg-gradient-to-br from-[#7d8894] via-[#3f464e] to-[#15181c]",
  dark: "bg-gradient-to-br from-[#3a1113] via-[#210a0b] to-[#0b0708]",
};

export function CardItem({ card }: { card: ProductRecord }) {
  const isItem = card.kind === "item";
  const free = Math.max(0, 100 - card.used);
  const title = card.accent || (isItem ? "Produto" : "Cartão");
  const message = `Olá ${BRAND.name}! Quero ${isItem ? "este item" : "esta CC"}: ${title}${card.bank ? ` — ${card.bank}` : ""}${card.price ? ` — ${card.price}` : ""} (ref #${card.id}).`;

  if (isItem) {
    return (
      <article className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10">
        <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
          {card.imageUrl ? (
            <img src={card.imageUrl} alt={title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
          ) : (
            <div className="grid h-full place-items-center text-muted-foreground"><Package size={42} /></div>
          )}
          <div className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">{card.category}</div>
        </div>
        <div className="p-5">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-primary">{card.bank || "Item"}</p>
          <h3 className="mt-1 text-lg font-bold">{title}</h3>
          {card.description && <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{card.description}</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-base font-bold text-foreground">{card.price || "Consultar"}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Check size={14} className="text-primary" /> Disponível</span>
          </div>
          <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground transition hover:brightness-110">
            <MessageCircle size={15} /> Quero no WhatsApp
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10">
      {card.imageUrl ? (
        <div className="h-48 overflow-hidden bg-secondary"><img src={card.imageUrl} alt={title} className="h-full w-full object-cover" /></div>
      ) : (
        <div className={`relative h-48 overflow-hidden p-5 ${toneClasses[card.tone]}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(255,255,255,.2),transparent_45%)]" />
          <div className="relative flex items-start justify-between">
            <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-white/80">{card.bank || "Banco"}</p><p className="mt-1 text-sm font-semibold text-white">{title}</p></div>
            <ShieldCheck size={18} className="text-white/80" />
          </div>
          <div className="absolute bottom-5 left-5 right-5"><div className="mb-3 h-6 w-9 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-500 shadow-inner" /><div className="flex items-end justify-between"><div><p className="text-xs font-bold tracking-wide text-white">{card.holder}</p><p className="mt-1 text-[10px] tracking-[.2em] text-white/70">550209 •••• •••• ••••</p></div><p className="text-[10px] font-semibold text-white/80">{card.expires}</p></div></div>
        </div>
      )}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-4"><div><p className="text-[10px] uppercase tracking-[.11em] text-muted-foreground">Limite total</p><p className="mt-1 text-sm font-bold text-foreground">{card.total}</p></div><div><p className="text-[10px] uppercase tracking-[.11em] text-muted-foreground">Disponível</p><p className="mt-1 text-sm font-bold text-primary">{card.available}</p><p className="mt-1 text-[11px] text-primary">{free.toFixed(1)}% livre</p></div></div>
        <div className="mt-5"><div className="flex justify-between text-xs"><span className="text-muted-foreground">Utilização do limite</span><span className="text-foreground">{card.used}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-gradient-to-r from-primary to-[#ff6a3d]" style={{ width: `${card.used}%` }} /></div></div>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Check size={14} className="text-primary" /> Verificado</span><span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-primary" /> Protegido</span></div>
        <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground transition hover:brightness-110"><MessageCircle size={15} /> Quero essa CC no WhatsApp</a>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-black/30 px-5 py-3"><span className="text-sm font-bold text-foreground">{card.price}</span><span className="text-[10px] uppercase tracking-wider text-muted-foreground">valor de referência</span></div>
    </article>
  );
}
