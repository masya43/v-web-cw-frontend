import { useEffect, useState, useCallback} from "react";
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

  const [pendingItemIds, setPendingItemIds] = useState<Set<string>>(new Set());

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

  const handleInc = useCallback(async () => {
    if (!item?.id) return; // защита от отсутствия item
    const itemId = item.id;
    if (pendingItemIds.has(itemId)) return;

    setPendingItemIds(prev => new Set(prev).add(itemId));
    try {
      await inc(itemId);
    } finally {
      setPendingItemIds(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  }, [item?.id, pendingItemIds, inc]);

  const handleDec = useCallback(async () => {
    if (!item?.id || (cartItems[item.id] ?? 0) <= 0) return; // защита от ухода в минус
    const itemId = item.id;
    if (pendingItemIds.has(itemId)) return;

    setPendingItemIds(prev => new Set(prev).add(itemId));
    try {
      await dec(itemId);
    } finally {
      setPendingItemIds(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  }, [item?.id, cartItems, pendingItemIds, dec]);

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

      <div
  className="card"
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
    maxWidth: 900,
    alignItems: "start",
  }}
>
  {/* ЛЕВАЯ КОЛОНКА — ФОТО */}
  <div>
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
  </div>

  {/* ПРАВАЯ КОЛОНКА — ИНФОРМАЦИЯ */}
  <div>
    <h2 style={{ marginTop: 0 }}>{item.name}</h2>

    <div
      style={{
        fontSize: 22,
        fontWeight: 800,
        margin: "8px 0 16px",
      }}
    >
      {item.priceRub ?? 0} ₽
    </div>

    {/* ОПИСАНИЕ */}
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontWeight: 800,
          marginBottom: 6,
          opacity: 0.9,
        }}
      >
        Описание товара
      </div>

      <div
        style={{
          opacity: 0.85,
          lineHeight: 1.6,
          whiteSpace: "pre-line",
        }}
      >
        {item.description || "Описание отсутствует"}
      </div>
    </div>

    {/* КНОПКА КОРЗИНЫ — ВНИЗУ */}
    <div style={{ marginTop: 24 }}>
      {!token ? (
        <Link
          className="btn"
          to="/login"
          style={{
            display: "block",
            width: "100%",
            textAlign: "center",
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          Войти чтобы купить
        </Link>
      ) : qty === 0 ? (
        <button
          className="btn"
          onClick={handleInc}
          disabled={pendingItemIds.has(item.id)}
          style={{
            width: "100%",
            fontSize: 16,
            fontWeight: 800,
            opacity: pendingItemIds.has(item.id) ? 0.6 : 1,
            cursor: pendingItemIds.has(item.id) ? "not-allowed" : "pointer",
          }}
        >
          {pendingItemIds.has(item.id) ? "Добавляется..." : "В корзину"}
        </button>
      ) : (
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <button
            className="btn"
            onClick={handleDec}
            disabled={pendingItemIds.has(item.id)}
          >
            −
          </button>

          <div style={{ minWidth: 32, textAlign: "center", fontWeight: 900 }}>
            {qty}
          </div>

          <button
            className="btn"
            onClick={handleInc}
            disabled={pendingItemIds.has(item.id)}
          >
            +
          </button>
        </div>
      )}
    </div>

{/* КНОПКА "КУПИТЬ НА OZON" */}
{item.ozonUrl && (
  <div style={{ marginTop: 16 }}>
    <a
      href={item.ozonUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="btn"
      style={{
        display: "block",
        width: "100%",
        textAlign: "center",
        fontSize: 16,
        fontWeight: 800,
      }}
    >
      Купить на OZON
    </a>
  </div>
)}
  </div>
</div>


        
    </div>
  );
}
