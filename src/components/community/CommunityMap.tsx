"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import { SharedHome } from "@/lib/community";

// Khung tọa độ bao trọn lãnh thổ Việt Nam — map luôn mở ra với toàn bộ đất
// nước trong tầm nhìn, không zoom gọn vào riêng cụm nhà đang có (yêu cầu
// "thể hiện full bản đồ Việt Nam").
const VIETNAM_BOUNDS: [[number, number], [number, number]] = [
  [8.2, 101.8],
  [23.5, 109.6],
];

/** 3 mốc tiến độ — mỗi mốc 1 màu riêng để thấy ngay trạng thái các nhà trên bản đồ mà không cần bấm vào từng điểm. */
const STAGE_BUCKETS = [
  { max: 2, color: "#D85C5C", label: "Mới bắt đầu" },
  { max: 4, color: "#E8B923", label: "Đang thi công" },
  { max: Infinity, color: "#2F8B69", label: "Sắp/đã hoàn thiện" },
] as const;

export function stageBucket(stageOrder: number) {
  return STAGE_BUCKETS.find((b) => stageOrder <= b.max) ?? STAGE_BUCKETS[STAGE_BUCKETS.length - 1];
}

export const STAGE_LEGEND = STAGE_BUCKETS;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function CommunityMap({
  homes,
  myHome,
}: {
  homes: SharedHome[];
  myHome?: { lat: number; lng: number; displayName: string; stageOrder: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersLayerRef = useRef<LayerGroup | null>(null);

  // Khởi tạo map đúng 1 lần khi mount — không phụ thuộc homes/myHome để
  // tránh unmount/remount map mỗi khi dữ liệu cập nhật (nguyên nhân lỗi
  // "_leaflet_pos" khi Leaflet dọn dẹp marker giữa lúc đang định vị).
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current).fitBounds(VIETNAM_BOUNDS);
      mapRef.current = map;
      markersLayerRef.current = L.layerGroup().addTo(map);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);
    });

    return () => {
      cancelled = true;
      markersLayerRef.current = null;
      const map = mapRef.current;
      mapRef.current = null;
      if (map) {
        // Leaflet đôi khi còn thao tác định vị marker/popup dở dang khi
        // component unmount — bọc try/catch để không làm crash cả app.
        try {
          map.remove();
        } catch {
          // bỏ qua lỗi dọn dẹp, map DOM node sẽ được React gỡ theo container
        }
      }
    };
  }, []);

  // Cập nhật marker mỗi khi danh sách nhà/vị trí của tôi thay đổi — vẽ lại
  // trên CÙNG map instance, không remount.
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !mapRef.current || !markersLayerRef.current) return;

      layer.clearLayers();

      for (const h of homes) {
        const bucket = stageBucket(h.stage_order);
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:16px;height:16px;border-radius:9999px;background:${bucket.color};border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.2)"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        const popupHtml = `
          <div style="font-size:13px;line-height:1.4">
            <p style="font-weight:600;margin:0 0 2px">${escapeHtml(h.display_name)}</p>
            <p style="margin:0 0 2px;color:${bucket.color}">● ${escapeHtml(h.stage_label)}</p>
            ${h.contact_note ? `<p style="margin:0;color:#286F65">${escapeHtml(h.contact_note)}</p>` : ""}
          </div>
        `;
        L.marker([h.lat, h.lng], { icon }).bindPopup(popupHtml).addTo(layer);
      }

      if (myHome) {
        const bucket = stageBucket(myHome.stageOrder);
        // Viền trắng dày hơn (4px thay vì 2px) để phân biệt với nhà người khác,
        // nhưng vẫn cùng màu theo đúng giai đoạn — tránh gây hiểu lầm như
        // trước đây (màu xanh cố định dù nhà đang ở giai đoạn mới bắt đầu).
        const ownIcon = L.divIcon({
          className: "",
          html: `<div style="width:18px;height:18px;border-radius:9999px;background:${bucket.color};border:4px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.3)"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        L.marker([myHome.lat, myHome.lng], { icon: ownIcon })
          .bindPopup(
            `<b>${escapeHtml(myHome.displayName)}</b><br/>Nhà của bạn (vị trí đã làm mờ)`
          )
          .addTo(layer);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [homes, myHome]);

  return (
    // isolate: Leaflet's panes (tile/marker/popup) có z-index riêng lên tới
    // 700-1000 nhưng .leaflet-container không tự tạo stacking context, nên
    // chúng có thể "lọt" ra đè lên modal/dialog khác trên trang nếu không
    // cô lập tại đây.
    <div
      ref={containerRef}
      className="isolate h-96 w-full rounded-2xl overflow-hidden border border-border bg-surface-2"
    />
  );
}
