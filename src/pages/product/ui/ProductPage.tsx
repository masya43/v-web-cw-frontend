import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Product } from "../../../entities/product/model/types";

export function ProductPage() {
  const { id } = useParams<{ id: string }>();

  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    fetch(`/api/products/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Product) => setItem(data))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Ошибка загрузки"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container">Загрузка...</div>;
  if (error) return <div className="container">Ошибка: {error}</div>;
  if (!item) return <div className="container">Не найдено</div>;

  return (
    <div className="container">
      <Link to="/" style={{ opacity: 0.7 }}>
        ← Назад в каталог
      </Link>

      <h1 style={{ marginTop: 8 }}>{item.name}</h1>

      <div className="card" style={{ maxWidth: 720 }}>
        <img
          src={item.imageUrl}
          alt={item.name}
          style={{ width: "100%", height: 280, objectFit: "cover", borderRadius: 10 }}
        />
        <p style={{ opacity: 0.8 }}>{item.description}</p>
        <p style={{ fontWeight: 600 }}>{item.priceRub} ₽</p>
      </div>
    </div>
  );
}
