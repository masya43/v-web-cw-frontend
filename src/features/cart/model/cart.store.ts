import { create } from "zustand";

type CartState = {
  ids: string[];
  count: number;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set, get) => ({
  ids: [],
  count: 0,

  add: (id) => {
    set((s) => ({ ids: [...s.ids, id], count: s.count + 1 }));
  },

  remove: (id) => {
    const ids = get().ids;
    const idx = ids.indexOf(id);
    if (idx === -1) return;

    const next = ids.slice();
    next.splice(idx, 1);

    set({ ids: next, count: Math.max(0, get().count - 1) });
  },

  clear: () => set({ ids: [], count: 0 }),
}));
