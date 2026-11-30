import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CommunityState {
  isSharing: boolean;
  displayName: string;
  contactNote: string;
  /** Tọa độ đã làm mờ lần gần nhất gửi lên server — giữ ổn định, không làm mờ lại mỗi lần cập nhật */
  fuzzedLat?: number;
  fuzzedLng?: number;
  setSharing: (v: boolean) => void;
  setDisplayName: (v: string) => void;
  setContactNote: (v: string) => void;
  setFuzzedLocation: (lat: number, lng: number) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set) => ({
      isSharing: false,
      displayName: "",
      contactNote: "",
      fuzzedLat: undefined,
      fuzzedLng: undefined,
      setSharing: (isSharing) => set({ isSharing }),
      setDisplayName: (displayName) => set({ displayName }),
      setContactNote: (contactNote) => set({ contactNote }),
      setFuzzedLocation: (fuzzedLat, fuzzedLng) => set({ fuzzedLat, fuzzedLng }),
    }),
    {
      name: "nha-minh-community",
    }
  )
);
