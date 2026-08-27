import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, LogOut, Pencil, Plus, ShieldAlert, Trash2, Upload } from "lucide-react";
import { addCategory, fetchCategories, fetchProducts, getCategories, getProducts, deleteProduct as deleteProductRemote, saveProducts, type ProductKind, type ProductRecord } from "@/lib/products";
import type { CardTone } from "@/lib/coyote";

const ADMIN_EMAIL = "davilettrari@gmail.com";
const SESSION_KEY = "coyote-admin-email";
const BANKS = ["Nubank", "Santander", "Inter", "C6 Bank"];

const emptyProduct = (): ProductRecord => ({
  id: Date.now(), category: "consul", kind: "card", bank: "Nubank", tone: "red", accent: "Gold", holder: "", total: "", available: "", used: 0, price: "", expires: "", imageUrl: "", description: "",
});

export const Route = createFileRoute("/admin")({ component: AdminPage });

function AdminPage() {
  const [email, setEmail] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [draft, setDraft] = useState<ProductRecord>(emptyProduct);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => { if (window.localStorage.getItem(SESSION_KEY) === ADMIN_EMAIL) setAuthenticated(true); }, []);
  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    (async () => {
      try {
        const [remoteProducts, remoteCategories] = await Promise.all([fetchProducts(), fetchCategories()]);
        if (active) { setProducts(remoteProducts); setCategories(remoteCategories); }
      } catch (err) {
        console.error(err);
        if (active) { setProducts(getProducts()); setCategories(getCategories()); setError("Não foi possível conectar ao banco online. Verifique o binding DB no Cloudflare."); }
      }
    })();
    return () => { active = false; };
  }, [authenticated]);

  const sortedProducts = useMemo(() => [...products].sort((a, b) => a.category.localeCompare(b.category) || a.id - b.id), [products]);
  const isCard = draft.kind === "card";

  function login(event: React.FormEvent) {
    event.preventDefault();
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) { setError("Este e-mail não tem acesso ao painel ADM."); return; }
    window.localStorage.setItem(SESSION_KEY, ADMIN_EMAIL); setAuthenticated(true); setError("");
  }

  function logout() { window.localStorage.removeItem(SESSION_KEY); setAuthenticated(false); setProducts([]); }
  function updateDraft<K extends keyof ProductRecord>(key: K, value: ProductRecord[K]) { setDraft((current) => ({ ...current, [key]: value })); }

  async function createCategory() {
    const value = newCategory.trim();
    if (!value) return;
    try {
      const next = await addCategory(value);
      setCategories(next); updateDraft("category", value); setNewCategory(""); setError("");
    } catch (err) {
      console.error(err); setError("Não foi possível criar a categoria no banco online.");
    }
  }

  function handleImageFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Escolha um arquivo de imagem."); return; }
    if (file.size > 2_500_000) { setError("A imagem deve ter no máximo 2,5 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => updateDraft("imageUrl", String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.category.trim() || !draft.accent.trim() || !draft.price.trim()) { setError("Preencha categoria, nome/título e preço."); return; }
    if (isCard && (!draft.total.trim() || !draft.available.trim())) { setError("Para cartão, preencha limite total e disponível."); return; }
    try {
      const next = editingId === null ? [...products, { ...draft, id: Date.now() }] : products.map((product) => product.id === editingId ? { ...draft, id: editingId } : product);
      const saved = await saveProducts(next);
      setProducts(saved); setCategories(getCategories()); setDraft(emptyProduct()); setEditingId(null); setError("");
    } catch (err) {
      console.error(err); setError("Não foi possível salvar no banco online. Verifique a configuração do D1.");
    }
  }

  function editProduct(product: ProductRecord) { setDraft(product); setEditingId(product.id); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function deleteProduct(id: number) {
    if (!window.confirm("Excluir este item?")) return;
    try { setProducts(await deleteProductRemote(id)); }
    catch (err) { console.error(err); setError("Não foi possível excluir o item no banco online."); }
  }

  if (!authenticated) return (
    <main className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <form onSubmit={login} className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-2xl">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShieldAlert /></div>
        <h1 className="text-2xl font-bold">Painel ADM</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Acesso autorizado somente para o administrador.</p>
        <label className="mt-6 block text-sm font-medium">Seu Gmail</label><input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="seuemail@gmail.com" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none ring-primary/40 focus:ring-2" />
        {error && <p className="mt-3 text-sm text-primary">{error}</p>}<button className="mt-5 w-full rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground">Entrar no ADM</button>
        <Link to="/" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">Voltar ao site</Link>
      </form>
    </main>
  );

  return (
    <main className="min-h-screen bg-background px-5 py-8 text-foreground lg:px-10"><div className="mx-auto max-w-6xl">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Área restrita</p><h1 className="mt-1 text-3xl font-bold">Painel ADM</h1><p className="mt-2 text-sm text-muted-foreground">Logado como {ADMIN_EMAIL}</p></div><div className="flex flex-wrap gap-3"><Link to="/" className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold">Ver site</Link><button onClick={logout} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold"><LogOut size={16} /> Sair</button></div></header>

      <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3"><div className="rounded-xl bg-primary/10 p-2 text-primary"><Plus size={20} /></div><div><h2 className="font-bold">{editingId === null ? "Adicionar item" : "Editar item"}</h2><p className="text-sm text-muted-foreground">Agora você pode cadastrar cartões ou qualquer outro produto, como skins, roupas e itens de jogos.</p></div></div>
        <form onSubmit={saveProduct} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Tipo"><select value={draft.kind} onChange={(e) => updateDraft("kind", e.target.value as ProductKind)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2"><option value="card">Cartão</option><option value="item">Produto / Item</option></select></Field>
          <Field label="Categoria"><select value={categories.includes(draft.category) ? draft.category : ""} onChange={(e) => updateDraft("category", e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2"><option value="" disabled>Escolha uma categoria</option>{categories.map((category) => <option key={category} value={category}>{category === "consul" ? "Consul" : category === "full" ? "CCs Full" : category}</option>)}</select></Field>
          <Field label="Nova categoria"><div className="flex gap-2"><input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); createCategory(); } }} placeholder="Ex.: Skins, Roupas, Jogos" className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /><button type="button" onClick={createCategory} className="rounded-xl border border-primary/40 px-3 py-2.5 font-bold text-primary">+ Criar</button></div></Field>
          <Field label={isCard ? "Banco" : "Banco / plataforma / origem"}><div className="flex gap-2"><select value={BANKS.includes(draft.bank) ? draft.bank : "__custom__"} onChange={(e) => { if (e.target.value !== "__custom__") updateDraft("bank", e.target.value); }} className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2"><option value="">Nenhum</option>{BANKS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}<option value="__custom__">Outro / escrever...</option></select></div><input value={draft.bank} onChange={(e) => updateDraft("bank", e.target.value)} placeholder={isCard ? "Ou escreva outro banco" : "Ex.: Steam, Roblox, Free Fire..."} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field>
          <Field label="Nome / título"><input value={draft.accent} onChange={(e) => updateDraft("accent", e.target.value)} placeholder={isCard ? "Gold, Black, Platinum..." : "Ex.: Camisa do personagem"} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field>
          <Field label="Descrição"><input value={draft.description || ""} onChange={(e) => updateDraft("description", e.target.value)} placeholder="Detalhes que o cliente deve ver" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field>
          <Field label="Imagem"><div className="rounded-xl border border-dashed border-border p-3"><div className="flex flex-wrap gap-2"><label className="flex cursor-pointer items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-bold"><Upload size={14} /> Escolher arquivo<input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageFile(e.target.files?.[0])} /></label><span className="self-center text-xs text-muted-foreground">ou cole uma URL abaixo</span></div><input value={draft.imageUrl || ""} onChange={(e) => updateDraft("imageUrl", e.target.value)} placeholder="https://.../imagem.jpg" className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-primary/40 focus:ring-2" />{draft.imageUrl && <img src={draft.imageUrl} alt="Prévia" className="mt-3 h-24 w-24 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}</div></Field>
          {isCard && <><Field label="Estilo"><select value={draft.tone} onChange={(e) => updateDraft("tone", e.target.value as CardTone)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2"><option value="red">Vermelho</option><option value="crimson">Crimson</option><option value="steel">Steel</option><option value="dark">Escuro</option></select></Field><Field label="Titular / identificação"><input value={draft.holder} onChange={(e) => updateDraft("holder", e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field><Field label="Limite total"><input value={draft.total} onChange={(e) => updateDraft("total", e.target.value)} placeholder="R$ 10.000,00" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field><Field label="Disponível"><input value={draft.available} onChange={(e) => updateDraft("available", e.target.value)} placeholder="R$ 8.000,00" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field><Field label="Utilização (%)"><input type="number" min="0" max="100" step="0.1" value={draft.used} onChange={(e) => updateDraft("used", Number(e.target.value))} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field><Field label="Validade"><input value={draft.expires} onChange={(e) => updateDraft("expires", e.target.value)} placeholder="06/2031" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field></>}
          <Field label="Preço"><input value={draft.price} onChange={(e) => updateDraft("price", e.target.value)} placeholder="R$ 199,90" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 outline-none ring-primary/40 focus:ring-2" /></Field>
          <div className="flex items-end gap-3 lg:col-span-2"><button className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground"><CheckCircle2 size={17} /> {editingId === null ? "Adicionar" : "Salvar alterações"}</button>{editingId !== null && <button type="button" onClick={() => { setDraft(emptyProduct()); setEditingId(null); }} className="rounded-xl border border-border px-5 py-3 font-bold">Cancelar</button>}</div>
        </form>
        {error && <p className="mt-4 text-sm text-primary">{error}</p>}
      </section>

      <section className="mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Itens cadastrados</h2><p className="text-sm text-muted-foreground">{products.length} item(ns) no total. Os dados vêm do Cloudflare D1.</p></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="border-b border-border text-muted-foreground"><tr><th className="px-3 py-3">Categoria</th><th className="px-3 py-3">Tipo</th><th className="px-3 py-3">Nome</th><th className="px-3 py-3">Banco/origem</th><th className="px-3 py-3">Preço</th><th className="px-3 py-3">Ações</th></tr></thead><tbody>{sortedProducts.map((product) => <tr key={product.id} className="border-b border-border/70"><td className="px-3 py-4">{product.category === "consul" ? "Consul" : product.category === "full" ? "CCs Full" : product.category}</td><td className="px-3 py-4">{product.kind === "card" ? "Cartão" : "Produto"}</td><td className="px-3 py-4 font-medium">{product.accent}</td><td className="px-3 py-4">{product.bank || "—"}</td><td className="px-3 py-4">{product.price || "—"}</td><td className="flex gap-2 px-3 py-3"><button onClick={() => editProduct(product)} className="rounded-lg border border-border p-2" title="Editar"><Pencil size={16} /></button><button onClick={() => deleteProduct(product.id)} className="rounded-lg border border-primary/40 p-2 text-primary" title="Excluir"><Trash2 size={16} /></button></td></tr>)}</tbody></table></div>
      </section>

      <div className="mt-8 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground"><strong className="text-foreground">Banco online:</strong> os produtos e categorias são salvos no Cloudflare D1 e ficam disponíveis para todos os dispositivos. As imagens escolhidas como arquivo são armazenadas junto ao cadastro; para imagens grandes, prefira uma URL.</div>
    </div></main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block text-sm font-medium">{label}<span className="mt-2 block">{children}</span></label>; }
