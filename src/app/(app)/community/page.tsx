"use client";

import { useEffect, useState } from "react";
import { Users, MapPin, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CommunityMap, STAGE_LEGEND } from "@/components/community/CommunityMap";
import { LocationPickerSheet } from "@/components/map/LocationPickerSheet";
import { useAppStore } from "@/lib/store";
import { useCommunityStore } from "@/lib/community-store";
import { currentStage } from "@/lib/calculations";
import { fuzzLocation } from "@/lib/location-privacy";
import { reverseGeocodeRegion } from "@/lib/weather";
import { isSupabaseConfigured, ensureAnonymousSession } from "@/lib/supabase-client";
import { deleteSharedHome, fetchSharedHomes, SharedHome, upsertSharedHome } from "@/lib/community";
import { notify } from "@/lib/toast";

export default function CommunityPage() {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const stages = useAppStore((s) => s.stages);

  const isSharing = useCommunityStore((s) => s.isSharing);
  const displayName = useCommunityStore((s) => s.displayName);
  const contactNote = useCommunityStore((s) => s.contactNote);
  const fuzzedLat = useCommunityStore((s) => s.fuzzedLat);
  const fuzzedLng = useCommunityStore((s) => s.fuzzedLng);
  const setSharing = useCommunityStore((s) => s.setSharing);
  const setDisplayName = useCommunityStore((s) => s.setDisplayName);
  const setContactNote = useCommunityStore((s) => s.setContactNote);
  const setFuzzedLocation = useCommunityStore((s) => s.setFuzzedLocation);

  const [homes, setHomes] = useState<SharedHome[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [draftName, setDraftName] = useState(displayName);
  const [draftContact, setDraftContact] = useState(contactNote);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [busy, setBusy] = useState(false);

  const configured = isSupabaseConfigured();
  const myStage = currentStage(stages);

  useEffect(() => {
    if (!configured) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ chạy 1 lần lúc mount để tắt trạng thái tải khi chưa cấu hình Supabase
      setLoading(false);
      return;
    }
    fetchSharedHomes().then((data) => {
      setHomes(data);
      setLoading(false);
    });
  }, [configured]);

  // Dữ liệu cũ từ trước khi đổi sang reverse-geocode có cấu trúc có thể còn
  // lưu nhầm mã bưu chính (chuỗi toàn số) làm khu vực — loại bỏ phòng hờ.
  const homeRegion = (h: SharedHome): string | null =>
    h.region && !/^\d+$/.test(h.region) ? h.region : null;

  const stageOptions = Array.from(
    new Map(homes.map((h) => [h.stage_label, h.stage_label])).values()
  );
  const regionOptions = Array.from(
    new Set(homes.map(homeRegion).filter((r): r is string => !!r))
  ).sort((a, b) => a.localeCompare(b, "vi"));
  const hasUnknownRegion = homes.some((h) => !homeRegion(h));

  const filteredHomes = homes.filter(
    (h) =>
      (stageFilter === "all" || h.stage_label === stageFilter) &&
      (regionFilter === "all" ||
        (regionFilter === "unknown" ? !homeRegion(h) : homeRegion(h) === regionFilter))
  );

  const handleShare = async () => {
    if (!homeProfile?.location) {
      setLocationPickerOpen(true);
      return;
    }
    if (!draftName.trim()) {
      notify.error("Nhập tên hiển thị trước đã nhé (không cần tên thật).");
      return;
    }
    setBusy(true);
    try {
      const userId = await ensureAnonymousSession();
      if (!userId) {
        notify.error("Không kết nối được — kiểm tra lại cấu hình Supabase trong .env.local.");
        return;
      }
      const fuzzed =
        fuzzedLat !== undefined && fuzzedLng !== undefined
          ? { lat: fuzzedLat, lng: fuzzedLng }
          : fuzzLocation(homeProfile.location.lat, homeProfile.location.lng, 1);
      setFuzzedLocation(fuzzed.lat, fuzzed.lng);
      const region = await reverseGeocodeRegion(
        homeProfile.location.lat,
        homeProfile.location.lng
      );

      const result = await upsertSharedHome({
        userId,
        displayName: draftName.trim(),
        lat: fuzzed.lat,
        lng: fuzzed.lng,
        stageOrder: myStage?.order ?? 0,
        stageLabel: myStage?.name ?? "Chưa rõ giai đoạn",
        projectType: homeProfile.type,
        contactNote: draftContact.trim() || undefined,
        region,
      });
      if (result.ok) {
        setDisplayName(draftName.trim());
        setContactNote(draftContact.trim());
        setSharing(true);
        notify.success("Đã chia sẻ vị trí gần đúng của bạn");
        const data = await fetchSharedHomes();
        setHomes(data);
      } else {
        notify.error("Không chia sẻ được lúc này, thử lại sau nhé.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStopSharing = async () => {
    setBusy(true);
    try {
      const userId = await ensureAnonymousSession();
      if (userId) await deleteSharedHome(userId);
      setSharing(false);
      notify.success("Đã ngừng chia sẻ");
      const data = await fetchSharedHomes();
      setHomes(data);
    } finally {
      setBusy(false);
      setConfirmStop(false);
    }
  };

  return (
    <div className="pb-6">
      <PageHeader
        title="Cộng đồng xây nhà"
        onBack
        subtitle="Xem các ngôi nhà khác đang dùng app, cùng trao đổi kinh nghiệm"
      />

      <div className="px-5 space-y-4">
        {!configured ? (
          <Card className="p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert size={18} className="text-warning mt-0.5 shrink-0" />
              <p className="text-sm text-text-secondary leading-relaxed">
                Tính năng này cần kết nối tới Supabase (cho phép nhiều người xem chung dữ liệu),
                nhưng ứng dụng chưa được cấu hình. Cần thêm{" "}
                <code className="text-xs bg-surface-2 px-1 py-0.5 rounded">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                và{" "}
                <code className="text-xs bg-surface-2 px-1 py-0.5 rounded">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                vào file .env.local — xem hướng dẫn trong .env.example và supabase/schema.sql.
              </p>
            </div>
          </Card>
        ) : (
          <>
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={16} className="text-text-secondary" />
                <p className="text-sm font-semibold">
                  {loading ? "Đang tải..." : `${filteredHomes.length} ngôi nhà đang hiển thị`}
                </p>
              </div>
              <CommunityMap
                homes={filteredHomes}
                myHome={
                  isSharing && fuzzedLat !== undefined && fuzzedLng !== undefined
                    ? { lat: fuzzedLat, lng: fuzzedLng, displayName, stageOrder: myStage?.order ?? 0 }
                    : null
                }
              />
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {STAGE_LEGEND.map((b) => (
                  <div key={b.label} className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: b.color }}
                    />
                    {b.label}
                  </div>
                ))}
              </div>
              {homes.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div>
                    <FieldLabel>Giai đoạn</FieldLabel>
                    <select
                      value={stageFilter}
                      onChange={(e) => setStageFilter(e.target.value)}
                      className="w-full h-11 rounded-2xl bg-surface-2 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="all">Tất cả giai đoạn</option>
                      {stageOptions.map((label) => (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <FieldLabel>Khu vực</FieldLabel>
                    <select
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value)}
                      className="w-full h-11 rounded-2xl bg-surface-2 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="all">Tất cả khu vực</option>
                      {regionOptions.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                      {hasUnknownRegion && <option value="unknown">Chưa rõ khu vực</option>}
                    </select>
                  </div>
                </div>
              )}
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                  <Users size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[15px]">
                    {isSharing ? "Bạn đang chia sẻ" : "Chia sẻ vị trí của bạn"}
                  </p>
                  <p className="text-xs text-text-secondary">
                    Vị trí hiển thị cho người khác đã được làm mờ ~1km, không ai biết địa chỉ
                    chính xác.
                  </p>
                </div>
              </div>

              {!isSharing ? (
                <div className="space-y-3">
                  <div>
                    <FieldLabel>Tên hiển thị</FieldLabel>
                    <Input
                      placeholder="Ví dụ: Nhà anh Minh, Q.Bình Thạnh"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel optional>Cách liên hệ (nếu muốn)</FieldLabel>
                    <Input
                      placeholder="Ví dụ: Zalo 090xxx"
                      value={draftContact}
                      onChange={(e) => setDraftContact(e.target.value)}
                    />
                  </div>
                  <Button className="w-full" disabled={busy} onClick={handleShare}>
                    {busy ? "Đang chia sẻ..." : "Chia sẻ vị trí của tôi"}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={busy}
                  onClick={() => setConfirmStop(true)}
                >
                  Ngừng chia sẻ
                </Button>
              )}
            </Card>
          </>
        )}
      </div>

      <LocationPickerSheet open={locationPickerOpen} onClose={() => setLocationPickerOpen(false)} />

      <ConfirmDialog
        open={confirmStop}
        title="Ngừng chia sẻ vị trí?"
        description="Nhà của bạn sẽ không còn hiện trên bản đồ cho người khác nữa."
        confirmLabel="Ngừng chia sẻ"
        onCancel={() => setConfirmStop(false)}
        onConfirm={handleStopSharing}
      />
    </div>
  );
}
