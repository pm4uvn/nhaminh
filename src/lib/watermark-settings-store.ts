import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WatermarkPreset = "minimal" | "standard" | "full";

interface WatermarkSettingsState {
  /** Mức độ thông tin đóng dấu lên ảnh — lưu riêng TRÊN MÁY NÀY (không đồng
   * bộ cloud), vì đây là tuỳ chọn hiển thị của người chụp, giống cài đặt
   * camera, không phải dữ liệu của ngôi nhà. */
  preset: WatermarkPreset;
  setPreset: (preset: WatermarkPreset) => void;
}

export const useWatermarkSettingsStore = create<WatermarkSettingsState>()(
  persist(
    (set) => ({
      preset: "standard",
      setPreset: (preset) => set({ preset }),
    }),
    { name: "nha-minh-watermark-settings" }
  )
);
