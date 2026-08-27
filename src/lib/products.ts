import type { CardItemData } from "@/lib/coyote";

export type ProductCategory = string;
export type ProductKind = "card" | "item";

export type ProductRecord = CardItemData & {
  category: ProductCategory;
  kind: ProductKind;
  imageUrl?: string;
  description?: string;
};

const STORAGE_KEY = "coyote-products-cache-v3";
const CATEGORIES_KEY = "coyote-categories-cache-v3";
const EVENT_NAME = "coyote-products-updated";

export const defaultCategories = ["consul", "full"];

function normalizeProduct(product: Partial<ProductRecord>, index = 0): ProductRecord {
  return {
    id: Number(product.id) || Date.now() + index,
    category: String(product.category || "consul"),
    kind: product.kind === "item" ? "item" : "card",
    bank: String(product.bank || ""),
    tone: (product.tone || "red") as ProductRecord["tone"],
    accent: String(product.accent || ""),
    holder: String(product.holder || ""),
    total: String(product.total || ""),
    available: String(product.available || ""),
    used: Number(product.used) || 0,
    price: String(product.price || ""),
    expires: String(product.expires || ""),
    imageUrl: typeof product.imageUrl === "string" ? product.imageUrl : "",
    description: typeof product.description === "string" ? product.description : "",
  };
}

function readCache<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeCache(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* cache is optional */ }
}

export function getProducts(): ProductRecord[] {
  return readCache<ProductRecord[]>(STORAGE_KEY, []).map(normalizeProduct);
}

export function getCategories(): string[] {
  const cached = readCache<string[]>(CATEGORIES_KEY, []);
  const productCategories = getProducts().map((p) => p.category).filter(Boolean);
  return Array.from(new Set([...defaultCategories, ...cached, ...productCategories]));
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { "content-type": "application/json", ...(init?.headers || {}) } });
  if (!response.ok) throw new Error((await response.text()) || `API ${response.status}`);
  return response.json() as Promise<T>;
}

export async function fetchProducts(): Promise<ProductRecord[]> {
  const data = await api<Partial<ProductRecord>[]>("/api/products");
  const products = Array.isArray(data) ? data.map(normalizeProduct) : [];
  writeCache(STORAGE_KEY, products);
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  writeCache(CATEGORIES_KEY, categories);
  window.dispatchEvent(new Event(EVENT_NAME));
  return products;
}

export async function fetchCategories(): Promise<string[]> {
  const data = await api<string[]>("/api/categories");
  const categories = Array.from(new Set(data.filter(Boolean)));
  writeCache(CATEGORIES_KEY, categories);
  window.dispatchEvent(new Event(EVENT_NAME));
  return Array.from(new Set([...defaultCategories, ...categories]));
}

export async function addCategory(category: string): Promise<string[]> {
  const normalized = category.trim();
  if (!normalized) return fetchCategories();
  await api("/api/categories", { method: "POST", body: JSON.stringify({ name: normalized }) });
  return fetchCategories();
}

export async function saveProducts(products: ProductRecord[]): Promise<ProductRecord[]> {
  for (const product of products) {
    await api("/api/products", { method: "POST", body: JSON.stringify(product) });
  }
  const fresh = await fetchProducts();
  return fresh;
}

export async function deleteProduct(id: number): Promise<ProductRecord[]> {
  await api(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" });
  return fetchProducts();
}

export function resetProducts() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CATEGORIES_KEY);
    window.dispatchEvent(new Event(EVENT_NAME));
  }
}

export function subscribeProducts(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

export function productSnapshot(category: ProductCategory) {
  return getProducts().filter((product) => product.category === category);
}
