import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../features/auth/model/auth.store";

export function LoginPage() {
  const nav = useNavigate();
  const setToken = useAuthStore((s) => s.setToken);

  const [email, setEmail] = useState("test@test.ru");
  const [password, setPassword] = useState("1234");
  const [error, setError] = useState<string | null>(null);

  async function getErrorMessage(r: Response) {
    try {
      const data = (await r.json()) as { message?: string };
      if (data?.message) return data.message;
    } catch {}
    return "Произошла ошибка. Попробуйте ещё раз.";
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!r.ok) {
      setError(await getErrorMessage(r));
      return;
    }

    const data = (await r.json()) as { token: string };
    setToken(data.token);
    nav("/cart");
  }

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const r = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!r.ok) {
      setError(await getErrorMessage(r));
      return;
    }

    const data = (await r.json()) as { token: string };
    setToken(data.token);
    nav("/cart");
  }

  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <h1 style={{ marginTop: 8 }}>Вход</h1>

      <form onSubmit={onLogin} className="card" style={{ display: "grid", gap: 10 }}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label>
          Пароль
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
        </label>

        {error && <div style={{ color: "crimson" }}>{error}</div>}

        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn" type="submit">
            Войти
          </button>
          <button className="btn" type="button" onClick={onRegister}>
            Регистрация
          </button>
        </div>
      </form>
    </div>
  );
}
