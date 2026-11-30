import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GeminiModelState {
  /** undefined = tự động (dùng chuỗi dự phòng mặc định) */
  selectedModel: string | undefined;
  setSelectedModel: (model: string | undefined) => void;
}

export const useGeminiModelStore = create<GeminiModelState>()(
  persist(
    (set) => ({
      selectedModel: undefined,
      setSelectedModel: (selectedModel) => set({ selectedModel }),
    }),
    {
      name: "nha-minh-gemini-model",
    }
  )
);
