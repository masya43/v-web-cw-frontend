import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../../features/cart/model/cart.store";
import { Product } from "../../../entities/product/model/types";

export function CatalogPage() {
  const add = useCartStore((s) => s.add);

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Product[]) => setItems(data))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Ошибка загрузки"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Загрузка...</div>;
  if (error) return <div className="container">Ошибка: {error}</div>;

  return (
    <div className="container">
      <h1 style={{ marginTop: 8 }}>Каталог</h1>

      <div className="grid">
        {items.map((p) => (
          <div key={p.id} className="card">
            <img
              src={p.imageUrl}
              alt={p.name}
              style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10 }}
            />
            <div className="card__title">
              <Link to={`/products/${p.id}`}>{p.name}</Link>
            </div>
            <p className="card__price">{p.priceRub} ₽</p>
            <button className="btn" onClick={() => add(p.id)}>
              В корзину
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
