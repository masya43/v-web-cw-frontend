import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Product } from "../../../entities/product/model/types";
import { useAuthStore } from "../../../features/auth/model/auth.store";
import { useCartStore } from "../../../features/cart/model/cart.store";

export function ProductPage() {
  const { id } = useParams<{ id: string }>();

  const token = useAuthStore((s) => s.token);

  const cartItems = useCartStore((s) => s.items);
  const refreshCart = useCartStore((s) => s.refresh);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const clearCart = useCartStore((s) => s.clear);

  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // загрузка товара
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setError(null);

    fetch(`/api/products/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Product) => setItem(data))
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Ошибка загрузки"),
      )
      .finally(() => setLoading(false));
  }, [id]);

  // подтянуть корзину при наличии токена
  useEffect(() => {
    if (token) refreshCart();
    else clearCart();
  }, [token]);

  if (loading) return <div className="container">Загрузка...</div>;
  if (error) return <div className="container">Ошибка: {error}</div>;
  if (!item) return <div className="container">Не найдено</div>;

  const qty = cartItems[item.id] ?? 0;

  return (
    <div className="container">
      <Link to="/" style={{ opacity: 0.7 }}>
        ← Назад в каталог
      </Link>

      <h1 style={{ marginTop: 8 }}>{item.name}</h1>

      <div className="card" style={{ maxWidth: 400 }}>
        <img
          src={item.imageUrl ?? "https://placehold.co/800x800?text=No+Image"}
          alt={item.name}
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            objectFit: "cover",
            borderRadius: 16,
            display: "block",
          }}
        />

        <p style={{ opacity: 0.8 }}>{item.description}</p>
        <p style={{ fontWeight: 600 }}>{item.priceRub ?? 0} ₽</p>

        <div style={{ marginTop: 12 }}>
          {!token ? (
            <Link className="btn" to="/login">
              Войти чтобы купить
            </Link>
          ) : qty === 0 ? (
            <button className="btn" onClick={() => inc(item.id)}>
              В корзину
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button className="btn" onClick={() => dec(item.id)}>
                −
              </button>
              <div style={{ minWidth: 24, textAlign: "center", fontWeight: 700 }}>
                {qty}
              </div>
              <button className="btn" onClick={() => inc(item.id)}>
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
