import { create } from "zustand";
import { apiFetch } from "../../../shared/api/http";
import { useAuthStore } from "../../auth/model/auth.store";

type CartState = {
  items: Record<string, number>; // productId -> qty
  count: number; // сумма qty
  refresh: () => Promise<void>;
  setQty: (productId: string, qty: number) => Promise<void>;
  inc: (productId: string) => Promise<void>;
  dec: (productId: string) => Promise<void>;
  clear: () => void;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: {},
  count: 0,

  clear: () => set({ items: {}, count: 0 }),

  refresh: async () => {
    const token = useAuthStore.getState().token;
    if (!token) {
      set({ items: {}, count: 0 });
      return;
    }

    const r = await apiFetch("/api/cart");
    if (!r.ok) throw new Error(`HTTP ${r.status}`);

    const data = (await r.json()) as { items: Array<{ productId: string; qty: number }> };

    const map: Record<string, number> = {};
    let total = 0;
    for (const i of data.items) {
      map[i.productId] = i.qty;
      total += i.qty;
    }

    set({ items: map, count: total });
  },

  setQty: async (productId: string, qty: number) => {
    const token = useAuthStore.getState().token;
    if (!token) throw new Error("NO_AUTH");

    const r = await apiFetch("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, qty }),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);

    const next = { ...get().items };
    if (qty <= 0) delete next[productId];
    else next[productId] = qty;

    const total = Object.values(next).reduce((s, n) => s + n, 0);
    set({ items: next, count: total });
  },

  inc: async (productId: string) => {
    const cur = get().items[productId] ?? 0;
    await get().setQty(productId, cur + 1);
  },

  dec: async (productId: string) => {
    const cur = get().items[productId] ?? 0;
    await get().setQty(productId, Math.max(0, cur - 1));
  },
}));
