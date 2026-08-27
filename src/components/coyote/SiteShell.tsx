import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck, Search, LockKeyhole, Star, Settings } from "lucide-react";
import { BRAND, whatsappLink } from "@/lib/coyote";

const tabs = [
  { to: "/", label: "Consul" },
  { to: "/ccs-full", label: "CCs Full" },
] as const;

export function SiteShell({
  title,
  subtitle,
  children,
  activeTab,
}: {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  activeTab: "/" | "/ccs-full";
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center gap-6 px-5 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/favicon.png"
              alt="Logo CoyoteCCS"
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-primary/40 shadow-[0_0_26px_rgba(225,10,20,.35)]"
            />
            <span className="text-left">
              <strong className="block text-[15px] tracking-wide">
                Coyote<span className="text-primary">CCS</span>
              </strong>
              <small className="text-[10px] uppercase tracking-[.2em] text-muted-foreground">
                {BRAND.tagline}
              </small>
            </span>
          </Link>
          <Link
            to="/admin"
            className="ml-auto flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            <Settings size={17} />
            <span>ADM</span>
          </Link>
          <a
            href={whatsappLink(`Olá ${BRAND.name}, quero falar sobre CCs.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110"
          >
            <MessageCircle size={17} />
            <span className="hidden sm:inline">{BRAND.whatsappDisplay}</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </header>

      <section className="relative mx-auto max-w-[1440px] overflow-hidden px-5 pb-8 pt-14 lg:px-10">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/25 blur-[110px]" />
        <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center">
          <img
            src="/favicon.png"
            alt="Logo CoyoteCCS"
            className="w-56 shrink-0 rounded-full ring-2 ring-primary/40 shadow-[0_0_60px_rgba(225,10,20,.35)] sm:w-72"
          />
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.15em] text-primary">
              <Star size={13} /> {BRAND.name}
            </div>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-.03em] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">{subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappLink(`Olá ${BRAND.name}, quero uma CC.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_10px_35px_rgba(225,10,20,.3)] transition hover:brightness-110"
              >
                <MessageCircle size={18} /> Quero uma CC agora
              </a>
              <span className="flex items-center gap-2 rounded-2xl border border-border px-5 py-3.5 text-sm text-muted-foreground">
                <ShieldCheck size={17} className="text-primary" /> Atendimento direto no WhatsApp
              </span>
            </div>
          </div>
        </div>
      </section>

      <nav className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <div className="flex w-full max-w-md flex-col gap-2 rounded-2xl border border-border bg-card p-2">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                activeTab === tab.to
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {tab.label}
              <Search size={15} />
            </Link>
          ))}
        </div>
      </nav>

      {children}

      <section className="mt-16 border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 md:grid-cols-3 lg:px-10">
          <Feature icon={<ShieldCheck />} title="Tudo verificado" text="Cada item passa por checagem antes de entrar na lista." />
          <Feature icon={<LockKeyhole />} title="Negociação no zap" text={`Fale direto com a gente no ${BRAND.whatsappDisplay}.`} />
          <Feature icon={<Star />} title="Nota 5 estrelas" text="Clientes recorrentes e atendimento rápido todos os dias." />
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <span>© 2026 {BRAND.name}. {BRAND.tagline}.</span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" /> Online agora
        </span>
      </footer>

      <a
        href={whatsappLink(`Olá ${BRAND.name}, quero uma CC.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-2xl shadow-primary/30 transition hover:brightness-110"
      >
        <MessageCircle size={18} /> WhatsApp
      </a>
    </main>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
