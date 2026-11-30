import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AssistantTone, DEFAULT_ASSISTANT_TONE } from "./assistant-tone";

interface AssistantToneState {
  tone: AssistantTone;
  setTone: (tone: AssistantTone) => void;
}

export const useAssistantToneStore = create<AssistantToneState>()(
  persist(
    (set) => ({
      tone: DEFAULT_ASSISTANT_TONE,
      setTone: (tone) => set({ tone }),
    }),
    {
      name: "nha-minh-assistant-tone",
    }
  )
);
