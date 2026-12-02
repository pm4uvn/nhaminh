import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WatermarkPreset = "minimal" | "standard" | "full";

interface WatermarkSettingsState {
  /** Mức độ thông tin đóng dấu lên ảnh — lưu riêng TRÊN MÁY NÀY (không đồng
   * bộ cloud), vì đây là tuỳ chọn hiển thị của người chụp, giống cài đặt
   * camera, không phải dữ liệu của ngôi nhà. */
  preset: WatermarkPreset;
  setPreset: (preset: WatermarkPreset) => void;
  /** Có gắn toạ độ GPS vào dấu ảnh hay không — tách riêng khỏi preset để
   * người dùng tắt/bật độc lập (vd thích "Đầy đủ" nhưng không muốn lộ toạ
   * độ chính xác). Chọn preset "full" sẽ tự bật cờ này 1 lần (gợi ý mặc
   * định), nhưng sau đó người dùng tắt/bật lại tự do ở mọi preset. */
  includeGps: boolean;
  setIncludeGps: (includeGps: boolean) => void;
}

export const useWatermarkSettingsStore = create<WatermarkSettingsState>()(
  persist(
    (set) => ({
      preset: "standard",
      setPreset: (preset) => set({ preset }),
      includeGps: false,
      setIncludeGps: (includeGps) => set({ includeGps }),
    }),
    {
      name: "nha-minh-watermark-settings",
      version: 1,
      // Bản trước đây GPS là hệ quả của preset "full" — suy ra lại đúng giá
      // trị cũ cho dữ liệu đã lưu trước khi có cờ riêng này, để ảnh xuất ra
      // không đổi hành vi đột ngột sau khi cập nhật.
      migrate: (persisted, version) => {
        const state = persisted as Partial<WatermarkSettingsState> & { preset?: WatermarkPreset };
        if (version < 1) {
          return { ...state, includeGps: state.preset === "full" };
        }
        return state;
      },
    }
  )
);
