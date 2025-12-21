import { useEffect, useMemo, useState, useCallback } from "react";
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
  const [pendingItemIds, setPendingItemIds] = useState<Set<string>>(new Set());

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

  // Защищённые обработчики
  const handleInc = useCallback(async (id: string) => {
    if (pendingItemIds.has(id)) return;
    setPendingItemIds(prev => new Set(prev).add(id));
    try {
      await inc(id);
    } finally {
      setPendingItemIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [pendingItemIds, inc]);

  const handleDec = useCallback(async (id: string) => {
    if (pendingItemIds.has(id)) return;
    setPendingItemIds(prev => new Set(prev).add(id));
    try {
      await dec(id);
    } finally {
      setPendingItemIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [pendingItemIds, dec]);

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
          const isLoading = pendingItemIds.has(p.id);

          return (
            <Link
              key={p.id}
              to={`/products/${p.id}`}
              className="productCardLink"
            >
              <div className="productCard">
                <img
                  className="productCardImg"
                  src={p.imageUrl ?? "https://placehold.co/600x600?text=No+Image"}
                  alt={p.name}
                />

                <div className="productCardInfo">
                  <div className="productCardTitle">{p.name}</div>
                  <div className="productCardPrice">{p.priceRub ?? 0} ₽</div>

                  {!token ? (
                    <Link
                      className="btn"
                      to="/login"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      Войти чтобы купить
                    </Link>
                  ) : qty === 0 ? (
                    <button
                      className="btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleInc(p.id);
                      }}
                      disabled={isLoading}
                      style={{
                        opacity: isLoading ? 0.6 : 1,
                        cursor: isLoading ? "not-allowed" : "pointer",
                      }}
                    >
                      {isLoading ? "Добавляется..." : "В корзину"}
                    </button>
                  ) : (
                    <div
                      style={{ display: "flex", gap: 8, alignItems: "center" }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <button
                        className="btn"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDec(p.id);
                        }}
                        disabled={isLoading}
                        style={{ opacity: isLoading ? 0.6 : 1 }}
                      >
                        −
                      </button>

                      <div style={{ minWidth: 24, textAlign: "center", fontWeight: 900 }}>
                        {qty}
                      </div>

                      <button
                        className="btn"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleInc(p.id);
                        }}
                        disabled={isLoading}
                        style={{ opacity: isLoading ? 0.6 : 1 }}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      {filtered.length === 0 && <div style={{ opacity: 0.8, marginTop: 12 }}>Ничего не найдено</div>}
    </div>
  );
}