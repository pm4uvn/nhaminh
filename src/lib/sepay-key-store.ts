import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SepayKeyState {
  apiToken: string;
  setApiToken: (token: string) => void;
  clearApiToken: () => void;
}

export const useSepayKeyStore = create<SepayKeyState>()(
  persist(
    (set) => ({
      apiToken: "",
      setApiToken: (apiToken) => set({ apiToken: apiToken.trim() }),
      clearApiToken: () => set({ apiToken: "" }),
    }),
    {
      name: "nha-minh-sepay-token",
    }
  )
);
