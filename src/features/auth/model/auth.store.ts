import { create } from "zustand";

type AuthState = {
  token: string | null;
  setToken: (t: string | null) => void;
  logout: () => void;
};

const LS_KEY = "auth_token";

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem(LS_KEY),
  setToken: (t) => {
    if (t) localStorage.setItem(LS_KEY, t);
    else localStorage.removeItem(LS_KEY);
    set({ token: t });
  },
  logout: () => {
    localStorage.removeItem(LS_KEY);
    set({ token: null });
  },
}));
