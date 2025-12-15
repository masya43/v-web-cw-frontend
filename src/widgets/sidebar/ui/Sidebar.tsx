import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Category } from "../../../entities/category/model/types";

export function Sidebar() {
  const [sp] = useSearchParams();
  const active = sp.get("category") ?? "all";
  const isActiveAll = active === "all";

  const [cats, setCats] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d: Category[]) => setCats(d))
      .catch(() => setCats([]));
  }, []);

  function linkTo(slug: string) {
    const params = new URLSearchParams(sp);
    if (slug === "all") params.delete("category");
    else params.set("category", slug);
    return `/?${params.toString()}`;
  }

  return (
    <div
      style={{
        border: "1px solid var(--border)",
        background: "rgba(255,255,255,0.04)",
        borderRadius: 16,
        padding: 12,
      }}
    >
      <div style={{ fontWeight: 800, marginBottom: 10 }}>Категории</div>

      <div style={{ display: "grid", gap: 6 }}>

        <Link
          to={linkTo("all")}
          className="btn"
          style={{
            textDecoration: "none",
            background: isActiveAll ? "rgba(110,224,90,0.30)" : "rgba(110,224,90,0.10)",
            borderColor: isActiveAll ? "rgba(110,224,90,0.85)" : "rgba(110,224,90,0.35)",
            boxShadow: isActiveAll ? "0 0 0 2px rgba(110,224,90,0.22) inset" : undefined,
            fontWeight: isActiveAll ? 900 : 700,
          }}
        >
          Все товары
        </Link>

        {cats.map((c) => {
        const isActive = active === c.slug;

        return (
          <Link
            key={c.id}
            to={linkTo(c.slug)}
            className="btn"
            style={{
              textDecoration: "none",
              background: isActive ? "rgba(110,224,90,0.30)" : "rgba(110,224,90,0.10)",
              borderColor: isActive ? "rgba(110,224,90,0.85)" : "rgba(110,224,90,0.35)",
              boxShadow: isActive ? "0 0 0 2px rgba(110,224,90,0.22) inset" : undefined,
              fontWeight: isActive ? 900 : 700,
            }}
          >
            {c.name}
          </Link>
        );
      })}
      </div>
    </div>
  );
}
