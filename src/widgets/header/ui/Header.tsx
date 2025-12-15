import { Link } from "react-router-dom";
import { useCartStore } from "../../../features/cart/model/cart.store";

export function Header() {
  const count = useCartStore((s) => s.count);

  return (
    <div className="header">
      <div className="header__row container">
        <Link to="/" className="brand">
          Магазин электроники
        </Link>

        <div style={{ marginLeft: "auto", opacity: 0.8 }}>Корзина: {count}</div>
      </div>
    </div>
  );
}
