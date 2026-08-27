import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type D1Result = { results?: unknown[] };
type D1Database = {
  prepare(query: string): { bind(...values: unknown[]): { all<T>(): Promise<D1Result>; first<T>(): Promise<T | null>; run(): Promise<unknown> } };
};
type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};
type Env = { DB?: D1Database };

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}

async function readJson(request: Request) {
  try { return await request.json() as Record<string, unknown>; } catch { return {}; }
}

async function handleApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;
  if (!env.DB) return json({ error: "D1 não está conectado ao Worker (binding DB ausente)." }, 500);

  try {
    await ensureSchema(env.DB);

    if (url.pathname === "/api/categories" && request.method === "GET") {
      await env.DB.prepare("INSERT OR IGNORE INTO categories (id, name, description, image, created_at) VALUES (?, ?, '', '', ?), (?, ?, '', '', ?)")
        .bind("consul", "consul", Date.now(), "full", "full", Date.now()).run();
      const result = await env.DB.prepare("SELECT name FROM categories ORDER BY name COLLATE NOCASE ASC").bind().all<{ name: string }>();
      return json((result.results ?? []).map((row) => row.name));
    }

    if (url.pathname === "/api/categories" && request.method === "POST") {
      const body = await readJson(request);
      const name = String(body.name || "").trim();
      if (!name) return json({ error: "Nome da categoria é obrigatório." }, 400);
      await env.DB.prepare("INSERT OR IGNORE INTO categories (id, name, description, image, created_at) VALUES (?, ?, '', '', ?)")
        .bind(name.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || crypto.randomUUID(), name, Date.now()).run();
      return json({ ok: true });
    }

    if (url.pathname === "/api/products" && request.method === "GET") {
      const result = await env.DB.prepare("SELECT id, category_id as category, name, description, price, image as imageUrl, bank, available, available_text, kind, tone, accent, holder, total, used, expires FROM products ORDER BY created_at DESC").bind().all<ProductRecordRow>();
      return json((result.results ?? []).map(fromDb));
    }

    if (url.pathname === "/api/products" && request.method === "POST") {
      const body = await readJson(request);
      const product = normalizeApiProduct(body);
      await env.DB.prepare(`INSERT INTO products (id, category_id, name, description, price, image, bank, available, available_text, kind, tone, accent, holder, total, used, expires, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET category_id=excluded.category_id, name=excluded.name, description=excluded.description, price=excluded.price, image=excluded.image, bank=excluded.bank, available=excluded.available, available_text=excluded.available_text, kind=excluded.kind, tone=excluded.tone, accent=excluded.accent, holder=excluded.holder, total=excluded.total, used=excluded.used, expires=excluded.expires, updated_at=excluded.updated_at`)
        .bind(product.id, product.category, product.name, product.description, product.price, product.imageUrl, product.bank, product.available, product.availableText, product.kind, product.tone, product.accent, product.holder, product.total, product.used, product.expires, product.createdAt, Date.now()).run();
      return json({ ok: true });
    }

    const productMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/);
    if (productMatch && request.method === "DELETE") {
      await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(productMatch[1]).run();
      return json({ ok: true });
    }

    return json({ error: "Endpoint não encontrado." }, 404);
  } catch (error) {
    console.error(error);
    return json({ error: error instanceof Error ? error.message : "Erro no banco de dados." }, 500);
  }
}

type ProductRecordRow = Record<string, unknown>;
function fromDb(row: ProductRecordRow) {
  return {
    id: Number(row.id), category: String(row.category ?? ""), kind: row.kind === "item" ? "item" : "card",
    bank: String(row.bank ?? ""), tone: String(row.tone || "red"), accent: String(row.accent ?? row.name ?? ""), holder: String(row.holder ?? ""),
    total: String(row.total ?? ""), available: String(row.available_text ?? (Number(row.available) ? "Disponível" : "")), used: Number(row.used) || 0,
    price: String(row.price ?? ""), expires: String(row.expires ?? ""), imageUrl: String(row.imageUrl ?? ""), description: String(row.description ?? ""),
  };
}

function normalizeApiProduct(body: Record<string, unknown>) {
  const id = String(body.id || Date.now());
  return {
    id, category: String(body.category || "consul"), kind: body.kind === "item" ? "item" : "card", name: String(body.accent || body.name || "Produto"),
    description: String(body.description || ""), price: String(body.price || ""), imageUrl: String(body.imageUrl || ""), bank: String(body.bank || ""), available: body.available ? 1 : 0, availableText: String(body.available || ""),
    tone: String(body.tone || "red"), accent: String(body.accent || "Produto"), holder: String(body.holder || ""), total: String(body.total || ""), used: Number(body.used) || 0,
    expires: String(body.expires || ""), createdAt: Date.now(),
  };
}

async function ensureSchema(db: D1Database) {
  try {
    await db.prepare("ALTER TABLE products ADD COLUMN available_text TEXT").bind().run();
  } catch {
    // Column already exists.
  }
}

async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;
  const body = await response.clone().text();
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    if (payload.unhandled !== true || payload.message !== "HTTPError") return response;
  } catch { return response; }
  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), { status: 500, headers: { "content-type": "text/html; charset=utf-8" } });
}

export default {
  async fetch(request: Request, env: Env, ctx: unknown) {
    try {
      const apiResponse = await handleApi(request, env);
      if (apiResponse) return apiResponse;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), { status: 500, headers: { "content-type": "text/html; charset=utf-8" } });
    }
  },
};
