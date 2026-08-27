import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/coyote/SiteShell";
import { CardItem } from "@/components/coyote/CardItem";
import { fetchCategories, fetchProducts, getCategories, getProducts, subscribeProducts } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COYOTE TRAMPOS — Consul de cartões no WhatsApp" },
      { name: "description", content: "COYOTE TRAMPOS: consulte cartões verificados, veja limites disponíveis e feche direto no WhatsApp 44 99970-2161." },
    ],
  }),
  component: ConsulPage,
});

function ConsulPage() {
  const [categories, setCategories] = useState<string[]>(() => getCategories());
  const [selectedCategory, setSelectedCategory] = useState("consul");
  const [products, setProducts] = useState(() => getProducts());

  useEffect(() => {
    const update = () => {
      const nextCategories = getCategories();
      setCategories(nextCategories);
      setProducts(getProducts());
      setSelectedCategory((current) => nextCategories.includes(current) ? current : nextCategories[0] ?? "consul");
    };
    update();
    Promise.all([fetchCategories(), fetchProducts()]).then(([remoteCategories, remoteProducts]) => {
      setCategories(remoteCategories);
      setProducts(remoteProducts);
      setSelectedCategory((current) => remoteCategories.includes(current) ? current : remoteCategories[0] ?? "consul");
    }).catch(() => undefined);
    return subscribeProducts(update);
  }, []);

  const visibleProducts = products.filter((product) => product.category === selectedCategory);
  const label = selectedCategory === "consul" ? "Consul" : selectedCategory === "full" ? "CCs Full" : selectedCategory;

  return (
    <SiteShell activeTab="/" title={<>COYOTE <span className="text-primary">TRAMPOS</span></>} subtitle="Escolha uma categoria, veja os cartões disponíveis e chame no WhatsApp para fechar.">
      <section className="mx-auto max-w-[1440px] px-5 pt-8 lg:px-10">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${selectedCategory === category ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
            >
              {category === "consul" ? "Consul" : category === "full" ? "CCs Full" : category}
            </button>
          ))}
        </div>

        <h2 className="mt-8 text-2xl font-bold tracking-tight">{label}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Cartões cadastrados nessa categoria</p>
        {visibleProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Nenhum produto cadastrado nesta categoria.</div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {visibleProducts.map((card) => <CardItem key={card.id} card={card} />)}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
