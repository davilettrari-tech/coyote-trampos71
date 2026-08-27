import { useEffect, useState } from "react";
import { fetchProducts, getProducts, subscribeProducts, type ProductCategory, type ProductRecord } from "@/lib/products";

export function useProducts(category: ProductCategory) {
  const [products, setProducts] = useState<ProductRecord[]>(() =>
    getProducts().filter((product) => product.category === category),
  );

  useEffect(() => {
    let active = true;
    const update = () => setProducts(getProducts().filter((product) => product.category === category));
    update();
    fetchProducts().then((remote) => { if (active) setProducts(remote.filter((product) => product.category === category)); }).catch(() => undefined);
    const unsubscribe = subscribeProducts(update);
    return () => { active = false; unsubscribe(); };
  }, [category]);

  return products;
}
