import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { useAuthStore } from "../../../features/auth/model/auth.store";
import { useCartStore } from "../../../features/cart/model/cart.store";
import { Product } from "../../../entities/product/model/types";

export function CatalogPage() {
  const [sp] = useSearchParams();
  const category = sp.get("category") ?? "all";
  const q = (sp.get("q") ?? "").trim().toLowerCase();

  const token = useAuthStore((s) => s.token);

  const cartItems = useCartStore((s) => s.items);
  const refreshCart = useCartStore((s) => s.refresh);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const clearCart = useCartStore((s) => s.clear);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadProducts(slug: string) {
    setLoading(true);
    setError(null);
    try {
      const qs = slug !== "all" ? `?category=${encodeURIComponent(slug)}` : "";
      const r = await fetch(`/api/products${qs}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = (await r.json()) as Product[];
      setProducts(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }

  // 1) корзина подтягивается когда есть токен
  useEffect(() => {
    if (token) refreshCart();
    else clearCart();
  }, [token]);

  // 2) товары загружаются при смене category в URL
  useEffect(() => {
    loadProducts(category);
  }, [category]);

  // 3) фильтрация по поиску (q) на клиенте
  const filtered = useMemo(() => {
    if (!q) return products;
    return products.filter((p) => {
      const name = (p.name ?? "").toLowerCase();
      const desc = (p.description ?? "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [products, q]);

  if (loading) return <div className="container">Загрузка...</div>;
  if (error) return <div className="container">Ошибка: {error}</div>;

  return (
    <div className="container">
      <h1 style={{ marginTop: 8 }}>Каталог</h1>

      <div className="productsGrid" style={{ marginTop: 12 }}>
        {filtered.map((p) => {
          const qty = cartItems[p.id] ?? 0;

          return (
            <div key={p.id} className="productCard">
              <img
                className="productCardImg"
                src={p.imageUrl ?? "https://placehold.co/600x600?text=No+Image"}
                alt={p.name}
              />

              <div className="productCardInfo">
                <div className="productCardTitle">
                  <Link to={`/products/${p.id}`}>{p.name}</Link>
                </div>

                <div className="productCardPrice">{p.priceRub ?? 0} ₽</div>

                {!token ? (
                  <Link className="btn" to="/login">
                    Войти чтобы купить
                  </Link>
                ) : qty === 0 ? (
                  <button className="btn" onClick={() => inc(p.id)}>
                    В корзину
                  </button>
                ) : (
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button className="btn" onClick={() => dec(p.id)}>
                      −
                    </button>
                    <div style={{ minWidth: 24, textAlign: "center", fontWeight: 900 }}>
                      {qty}
                    </div>
                    <button className="btn" onClick={() => inc(p.id)}>
                      +
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && <div style={{ opacity: 0.8, marginTop: 12 }}>Ничего не найдено</div>}
    </div>
  );
}
