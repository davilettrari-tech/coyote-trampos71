import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/coyote/SiteShell";
import { CardItem } from "@/components/coyote/CardItem";
import { useProducts } from "@/hooks/use-products";

export const Route = createFileRoute("/ccs-full")({
  head: () => ({
    meta: [
      { title: "CCs Full — CoyoteCCS" },
      { name: "description", content: "CCs Full da CoyoteCCS: cartões com dados completos, limites altos e atendimento direto no WhatsApp 44 99970-2161." },
    ],
  }),
  component: CcsFullPage,
});

function CcsFullPage() {
  const fullCards = useProducts("full");

  return (
    <SiteShell activeTab="/ccs-full" title={<>CCs <span className="text-primary">Full</span> com dados completos.</>} subtitle="Lista Full com limites altos e informação completa. Escolha a sua e chame no WhatsApp para receber os dados.">
      <section className="mx-auto max-w-[1440px] px-5 pt-8 lg:px-10">
        <h2 className="text-2xl font-bold tracking-tight">CCs Full</h2>
        <p className="mt-1 text-sm text-muted-foreground">Dados completos • entrega imediata pelo WhatsApp</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {fullCards.map((card) => <CardItem key={card.id} card={card} />)}
        </div>
      </section>
    </SiteShell>
  );
}
