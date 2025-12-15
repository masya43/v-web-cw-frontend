import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../../features/auth/model/auth.store";
import { useCartStore } from "../../../features/cart/model/cart.store";

export function Header() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");

  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);

  const cartCount = useCartStore((s) => s.count);
  const clearCart = useCartStore((s) => s.clear);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(sp);
    if (q.trim()) params.set("q", q.trim());
    else params.delete("q");
    nav({ pathname: "/", search: params.toString() });
  }

  function onLogout() {
    logout();
    clearCart();
    nav("/");
  }

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        backdropFilter: "blur(10px)",
        background: "rgba(11,37,54,0.75)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "220px 1fr 260px",
          gap: 12,
          alignItems: "center",
          padding: "12px 16px",
        }}
      >
        <Link to="/" style={{ fontWeight: 900, letterSpacing: 0.5, fontSize: 20 }}>
          AM <span style={{ color: "var(--accent)" }}>SHOP</span>
        </Link>

        <form onSubmit={onSubmit} style={{ display: "flex", gap: 8 }}>
          <input
            className="input"
            placeholder="Искать товары..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn btnAccent" type="submit" style={{ whiteSpace: "nowrap" }}>
            Поиск
          </button>
        </form>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, alignItems: "center" }}>
          <Link className="btn" to="/cart" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            Корзина <span className="badge">{cartCount}</span>
          </Link>

          {token ? (
            <button className="btn" onClick={onLogout}>
              Выйти
            </button>
          ) : (
            <Link className="btn" to="/login">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
