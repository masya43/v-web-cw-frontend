import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../../shared/api/http";
import { useAuthStore } from "../../../features/auth/model/auth.store";
import { useCartStore } from "../../../features/cart/model/cart.store";

type CartItem = {
  productId: string;
  qty: number;
  product: null | {
    id: string;
    name: string;
    imageUrl: string | null;
    priceRub: number | null;
  };
};

export function CartPage() {
  const token = useAuthStore((s) => s.token);

  const refreshCart = useCartStore((s) => s.refresh);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    const r = await apiFetch("/api/cart");
    if (!r.ok) {
      setError(`HTTP ${r.status}`);
      setLoading(false);
      return;
    }

    const data = (await r.json()) as { items: CartItem[] };
    setItems(data.items);
    setLoading(false);

    // обновим счетчик в хедере (CartStore)
    await refreshCart();
  }

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setItems([]);
      return;
    }
    load();
  }, [token]);

  async function onInc(productId: string) {
    await inc(productId);
    await load();
  }

  async function onDec(productId: string) {
    await dec(productId);
    await load();
  }

  if (!token)
    return (
      <div className="container">
        Сначала войдите: <Link to="/login">/login</Link>
      </div>
    );

  if (loading) return <div className="container">Загрузка корзины...</div>;
  if (error) return <div className="container">Ошибка: {error}</div>;

  const total = items.reduce((sum, i) => sum + (i.product?.priceRub ?? 0) * i.qty, 0);

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ marginTop: 8 }}>Корзина</h1>
        <Link className="btn" to="/">
          В каталог
        </Link>
      </div>

      <div className="card" style={{ display: "grid", gap: 12 }}>
        {items.length === 0 ? (
          <div>Корзина пустая</div>
        ) : (
          items.map((i) => (
            <div
              key={i.productId}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>{i.product?.name ?? i.productId}</div>
                <div style={{ opacity: 0.8 }}>{i.product?.priceRub ?? 0} ₽</div>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button className="btn" onClick={() => onDec(i.productId)}>
                  −
                </button>
                <div style={{ minWidth: 24, textAlign: "center", fontWeight: 700 }}>{i.qty}</div>
                <button className="btn" onClick={() => onInc(i.productId)}>
                  +
                </button>
              </div>

              <div style={{ fontWeight: 800 }}>
                {(i.product?.priceRub ?? 0) * i.qty} ₽
              </div>
            </div>
          ))
        )}

        <hr />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>Итого</div>
          <div style={{ fontWeight: 900 }}>{total} ₽</div>
        </div>
      </div>
    </div>
  );
}
