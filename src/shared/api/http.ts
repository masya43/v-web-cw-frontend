import { useAuthStore } from "../../features/auth/model/auth.store";

export async function apiFetch(input: string, init?: RequestInit) {
  const token = useAuthStore.getState().token;

  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(input, { ...init, headers });
  return res;
}
