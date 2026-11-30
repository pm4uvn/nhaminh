"use client";

import { useEffect, useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FieldLabel, Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { Info, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  getLatestWbsTemplateVersionId,
  loadWbsTemplateBundle,
} from "@/lib/wbs-templates";
import {
  ExistingWbsTaskRef,
  WbsExclusionRef,
  WbsGenerationFloorInput,
  WbsGenerationZoneInput,
  WbsTemplateBundle,
  generateWbsTasks,
} from "@/lib/wbs-engine";
import {
  CONSTRUCTION_SCOPE_DEFAULT_PHASES,
  FoundationType,
  RoofType,
  WBS_ADDITIONAL_REQUIREMENTS,
  WBS_CONSTRUCTION_SCOPES,
  WBS_FLAG_LABELS,
  WBS_FOUNDATION_TYPES,
  WBS_ROOF_TYPES,
  WbsConstructionScope,
  defaultConstructionScopeFromHomeType,
  resolveWbsFlags,
} from "@/lib/wbs-inference";

const CONSTRUCTION_SCOPE_KEYS = WBS_CONSTRUCTION_SCOPES.map((s) => s.key);
function isConstructionScope(v: string): v is WbsConstructionScope {
  return (CONSTRUCTION_SCOPE_KEYS as string[]).includes(v);
}

const ZONE_TYPES: { key: string; label: string }[] = [
  { key: "roof", label: "Mái" },
  { key: "terrace", label: "Sân thượng" },
  { key: "balcony", label: "Ban công" },
  { key: "exterior", label: "Ngoại thất" },
  { key: "yard", label: "Sân, vườn" },
];

const ROOM_KIND_TO_TYPE: Record<string, string> = {
  living: "living_room",
  bedroom: "bedroom",
  bathroom: "bathroom",
  kitchen: "kitchen",
  altar: "worship_room",
  balcony: "balcony",
  other: "other",
};

/** Khoá vị trí ổn định cho zone — KHÔNG dùng Date.now() (trước đây dùng, khiến mở lại
 * wizard và "khai lại" cùng 1 khu vực luôn sinh locationKey mới, phá tính idempotent). */
function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeZoneKey(type: string, name: string | undefined, existingKeys: Set<string>): string {
  const base = name ? `${type}-${slugify(name)}` : type;
  if (!existingKeys.has(base)) return base;
  let i = 2;
  while (existingKeys.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

interface WizardZone {
  key: string;
  type: string;
  name?: string;
  /** Chỉ có ý nghĩa với type "roof"/"terrace" — dùng suy luận flag roof_access. */
  accessible?: boolean;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6;

export function WbsWizardSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const floors = useAppStore((s) => s.floors);
  const rooms = useAppStore((s) => s.rooms);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const charter = useAppStore((s) => s.projectCharter);
  const wbsProject = useAppStore((s) => s.wbsProject);
  const wbsLocations = useAppStore((s) => s.wbsLocations);
  const wbsTasks = useAppStore((s) => s.wbsTasks);
  const wbsTaskExclusions = useAppStore((s) => s.wbsTaskExclusions);
  const generateWbsPlan = useAppStore((s) => s.generateWbsPlan);

  const [step, setStep] = useState<Step>(1);
  const [constructionScope, setConstructionScope] = useState<WbsConstructionScope>("new_construction");
  const [renovationOverride, setRenovationOverride] = useState(false);
  const [hasMezzanine, setHasMezzanine] = useState(false);
  const [zones, setZones] = useState<WizardZone[]>([]);
  const [newZoneType, setNewZoneType] = useState(ZONE_TYPES[0].key);
  const [newZoneName, setNewZoneName] = useState("");
  const [foundationType, setFoundationType] = useState<FoundationType>("unknown");
  const [roofTypes, setRoofTypes] = useState<RoofType[]>([]);
  const [additionalRequirements, setAdditionalRequirements] = useState<string[]>([]);

  const [bundle, setBundle] = useState<WbsTemplateBundle | null>(null);
  const [templateVersionId, setTemplateVersionId] = useState<string | null>(null);
  const [bundleLoading, setBundleLoading] = useState(false);
  const [bundleError, setBundleError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const existing = wbsProject;
    const prefillScope =
      existing && isConstructionScope(existing.buildingType)
        ? existing.buildingType
        : defaultConstructionScopeFromHomeType(homeProfile?.type);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset/prefill mỗi lần mở lại wizard
    setStep(1);
    setConstructionScope(prefillScope);
    setRenovationOverride(existing?.flags.includes("new_structure") ?? false);
    setHasMezzanine(false);
    setFoundationType((existing?.foundationType as FoundationType) ?? "unknown");
    setRoofTypes((existing?.roofTypes as RoofType[] | undefined) ?? []);
    setAdditionalRequirements(
      existing ? WBS_ADDITIONAL_REQUIREMENTS.map((r) => r.key).filter((k) => existing.flags.includes(k)) : []
    );
    setZones(
      existing
        ? wbsLocations
            .filter((l) => l.projectId === existing.id && l.type === "zone")
            .map((l) => ({
              key: l.key,
              type: l.subType ?? "exterior",
              name: l.name,
              accessible: l.subType === "terrace",
            }))
        : []
    );
    setBundleLoading(true);
    setBundleError(false);
    (async () => {
      const versionId = await getLatestWbsTemplateVersionId();
      if (!versionId) {
        setBundleError(true);
        setBundleLoading(false);
        return;
      }
      const loaded = await loadWbsTemplateBundle(versionId);
      if (!loaded) {
        setBundleError(true);
      } else {
        setBundle(loaded);
        setTemplateVersionId(versionId);
      }
      setBundleLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ prefill tại đúng thời điểm mở, không theo dõi các store field thay đổi trong lúc đang mở
  }, [open]);

  const newStructureResolved =
    constructionScope === "new_construction"
      ? true
      : constructionScope === "renovation"
        ? renovationOverride
        : false;

  function goNext() {
    setStep((s) => {
      let next = (s + 1) as Step;
      if (next === 3 && !newStructureResolved) next = 4;
      return (next > 6 ? 6 : next) as Step;
    });
  }

  function goBack() {
    setStep((s) => {
      let prev = (s - 1) as Step;
      if (prev === 3 && !newStructureResolved) prev = 2;
      return (prev < 1 ? 1 : prev) as Step;
    });
  }

  const wbsFloors: WbsGenerationFloorInput[] = useMemo(
    () =>
      floors.map((f) => ({
        key: f.id,
        name: f.name,
        rooms: rooms
          .filter((r) => r.floorId === f.id)
          .map((r) => ({ key: r.id, type: ROOM_KIND_TO_TYPE[r.kind ?? "other"] ?? "other", name: r.name })),
      })),
    [floors, rooms]
  );

  const engineZones: WbsGenerationZoneInput[] = useMemo(
    () => zones.map((z) => ({ key: z.key, type: z.type, name: z.name })),
    [zones]
  );

  const accessibleRooftop = zones.some(
    (z) => (z.type === "roof" || z.type === "terrace") && z.accessible
  );

  const resolvedFlags = useMemo(
    () =>
      resolveWbsFlags({
        scope: constructionScope,
        aboveGroundFloorCount: floors.length,
        hasMezzanine,
        basementFloorCount: charter?.scope.basementFloors ?? 0,
        accessibleRooftop,
        renovationNewStructureOverride: renovationOverride,
        foundationType,
        roofTypes,
        additionalRequirements,
      }),
    [
      constructionScope,
      floors.length,
      hasMezzanine,
      charter,
      accessibleRooftop,
      renovationOverride,
      foundationType,
      roofTypes,
      additionalRequirements,
    ]
  );

  const selectedPhases = useMemo(
    () => CONSTRUCTION_SCOPE_DEFAULT_PHASES[constructionScope],
    [constructionScope]
  );

  const existingTaskRefs: ExistingWbsTaskRef[] = useMemo(
    () =>
      wbsProject
        ? wbsTasks
            .filter((t) => t.projectId === wbsProject.id)
            .map((t) => ({ templateCode: t.templateCode, sourceLocationKey: t.sourceLocationKey }))
        : [],
    [wbsProject, wbsTasks]
  );
  const exclusionRefs: WbsExclusionRef[] = useMemo(
    () =>
      wbsProject
        ? wbsTaskExclusions
            .filter((e) => e.projectId === wbsProject.id)
            .map((e) => ({ templateCode: e.templateCode, sourceLocationKey: e.sourceLocationKey }))
        : [],
    [wbsProject, wbsTaskExclusions]
  );

  const preview = useMemo(() => {
    if (!bundle) return null;
    return generateWbsTasks(
      bundle,
      {
        buildingType: constructionScope,
        selectedPhases,
        flags: resolvedFlags.flags,
        pendingFlags: resolvedFlags.pendingFlags,
        floors: wbsFloors,
        zones: engineZones,
      },
      existingTaskRefs,
      exclusionRefs
    );
  }, [bundle, constructionScope, selectedPhases, resolvedFlags, wbsFloors, engineZones, existingTaskRefs, exclusionRefs]);

  const previewCountByPhase = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of preview?.tasksToCreate ?? []) {
      counts.set(t.phaseCode, (counts.get(t.phaseCode) ?? 0) + 1);
    }
    return counts;
  }, [preview]);

  const autoDerivedFlags = resolvedFlags.flags.filter((f) => !additionalRequirements.includes(f));

  function toggleRoofType(key: RoofType) {
    setRoofTypes((prev) => (prev.includes(key) ? prev.filter((r) => r !== key) : [...prev, key]));
  }

  function toggleRequirement(key: string) {
    setAdditionalRequirements((prev) =>
      prev.includes(key) ? prev.filter((r) => r !== key) : [...prev, key]
    );
  }

  function toggleZoneAccessible(key: string) {
    setZones((prev) => prev.map((z) => (z.key === key ? { ...z, accessible: !z.accessible } : z)));
  }

  function addZone() {
    const existingKeys = new Set(zones.map((z) => z.key));
    const key = makeZoneKey(newZoneType, newZoneName || undefined, existingKeys);
    setZones((prev) => [
      ...prev,
      {
        key,
        type: newZoneType,
        name: newZoneName || ZONE_TYPES.find((z) => z.key === newZoneType)?.label,
        accessible: newZoneType === "terrace",
      },
    ]);
    setNewZoneName("");
  }

  function handleConfirm() {
    if (!bundle || !templateVersionId) return;
    const result = generateWbsPlan({
      templateVersionId,
      buildingType: constructionScope,
      selectedPhases,
      flags: resolvedFlags.flags,
      pendingFlags: resolvedFlags.pendingFlags,
      foundationType,
      roofTypes,
      floors: wbsFloors,
      zones: engineZones,
      bundle,
    });
    notify.success(`Đã tạo ${result.createdCount} công việc theo kế hoạch thi công`);
    onClose();
  }

  const PHASE_LABELS: Record<string, string> = {
    "00": "Chuẩn bị xây dựng",
    "01": "Phần thô",
    "02": "Hoàn thiện",
    "03": "Nội thất",
    "04": "Bàn giao & bảo hành",
  };

  return (
    <Sheet open={open} onClose={onClose} title="Lập kế hoạch thi công chi tiết">
      {bundleLoading ? (
        <p className="text-sm text-text-secondary text-center py-8">Đang tải mẫu kế hoạch...</p>
      ) : bundleError ? (
        <Card className="p-4">
          <EmptyState
            icon={Info}
            title="Chưa có mẫu kế hoạch thi công"
            description="Cần chạy supabase/wbs_schema.sql và supabase/wbs_seed.sql trên Supabase trước khi dùng tính năng này."
          />
        </Card>
      ) : (
        <div className="space-y-5 pt-1">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <div key={s} className={cn("h-1.5 flex-1 rounded-full", s <= step ? "bg-primary" : "bg-surface-2")} />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold">Phạm vi xây dựng</p>
              <div className="space-y-2">
                {WBS_CONSTRUCTION_SCOPES.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setConstructionScope(s.key)}
                    className={cn(
                      "w-full rounded-xl border px-3.5 py-3 text-sm font-medium text-left transition-colors",
                      constructionScope === s.key
                        ? "border-primary bg-primary-light text-primary-dark"
                        : "border-border bg-surface text-text-secondary"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {constructionScope === "renovation" && (
                <label className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm">
                  <input
                    type="checkbox"
                    checked={renovationOverride}
                    onChange={(e) => setRenovationOverride(e.target.checked)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  Có đập phá, làm lại kết cấu mới (móng/cột/mái...)
                </label>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <p className="text-sm font-semibold mb-2">Quy mô công trình (lấy từ Hồ sơ ngôi nhà)</p>
                {floors.length === 0 ? (
                  <Card className="p-4">
                    <EmptyState
                      icon={Info}
                      title="Chưa khai báo tầng/phòng"
                      description="Vào Hồ sơ ngôi nhà để thêm tầng và phòng trước, kế hoạch sẽ sinh công việc theo đúng vị trí thực tế."
                    />
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {floors.map((f) => (
                      <Card key={f.id} className="p-3">
                        <p className="text-sm font-medium">{f.name}</p>
                        <p className="text-xs text-text-secondary">
                          {rooms.filter((r) => r.floorId === f.id).map((r) => r.name).join(", ") ||
                            "Chưa có phòng"}
                        </p>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={hasMezzanine}
                  onChange={(e) => setHasMezzanine(e.target.checked)}
                  className="h-4 w-4 rounded accent-primary"
                />
                Có tầng lửng
              </label>
              <div>
                <p className="text-sm font-semibold mb-2">Khu vực thêm (mái, sân thượng, ban công...)</p>
                {zones.length > 0 && (
                  <div className="space-y-2 mb-2">
                    {zones.map((z) => (
                      <div
                        key={z.key}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{z.name}</p>
                          {(z.type === "roof" || z.type === "terrace") && (
                            <label className="flex items-center gap-1.5 text-xs text-text-secondary mt-0.5">
                              <input
                                type="checkbox"
                                checked={!!z.accessible}
                                onChange={() => toggleZoneAccessible(z.key)}
                                className="h-3.5 w-3.5 rounded accent-primary"
                              />
                              Có thể lên được
                            </label>
                          )}
                        </div>
                        <button onClick={() => setZones((prev) => prev.filter((x) => x.key !== z.key))}>
                          <Trash2 size={14} className="text-text-secondary" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <select
                    value={newZoneType}
                    onChange={(e) => setNewZoneType(e.target.value)}
                    className="rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                  >
                    {ZONE_TYPES.map((z) => (
                      <option key={z.key} value={z.key}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                  <Input
                    placeholder="Tên (tuỳ chọn)"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                  />
                  <Button variant="outline" size="icon" onClick={addZone}>
                    <Plus size={16} />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className="text-sm font-semibold mb-2">Loại móng</p>
                <div className="flex flex-wrap gap-2">
                  {WBS_FOUNDATION_TYPES.map((f) => (
                    <Chip
                      key={f.key}
                      active={foundationType === f.key}
                      label={f.label}
                      onClick={() => setFoundationType(f.key)}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Loại mái (có thể chọn nhiều)</p>
                <div className="flex flex-wrap gap-2">
                  {WBS_ROOF_TYPES.map((r) => (
                    <Chip
                      key={r.key}
                      active={roofTypes.includes(r.key)}
                      label={r.label}
                      onClick={() => toggleRoofType(r.key)}
                    />
                  ))}
                </div>
                <p className="text-xs text-text-secondary mt-1.5">
                  Không chọn loại nào = chưa xác định — các công việc liên quan sẽ chờ xác nhận thay vì bị bỏ qua.
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold mb-1">Yêu cầu bổ sung</p>
              {WBS_ADDITIONAL_REQUIREMENTS.filter(
                (r) => !r.hiddenForScopes?.includes(constructionScope)
              ).map((r) => (
                <label
                  key={r.key}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={additionalRequirements.includes(r.key)}
                    onChange={() => toggleRequirement(r.key)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  {r.label}
                </label>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <FieldLabel>Xem trước</FieldLabel>

              <Card className="p-3.5 space-y-1 text-xs text-text-secondary">
                <p>
                  <span className="font-medium text-text-primary">Phạm vi: </span>
                  {WBS_CONSTRUCTION_SCOPES.find((s) => s.key === constructionScope)?.label}
                </p>
                {newStructureResolved && (
                  <>
                    <p>
                      <span className="font-medium text-text-primary">Móng: </span>
                      {WBS_FOUNDATION_TYPES.find((f) => f.key === foundationType)?.label}
                    </p>
                    <p>
                      <span className="font-medium text-text-primary">Mái: </span>
                      {roofTypes.length > 0
                        ? roofTypes.map((r) => WBS_ROOF_TYPES.find((x) => x.key === r)?.label).join(", ")
                        : "Chưa xác định"}
                    </p>
                  </>
                )}
                {additionalRequirements.length > 0 && (
                  <p>
                    <span className="font-medium text-text-primary">Yêu cầu thêm: </span>
                    {additionalRequirements.map((k) => WBS_FLAG_LABELS[k] ?? k).join(", ")}
                  </p>
                )}
              </Card>

              {autoDerivedFlags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">
                    Tự động suy ra
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {autoDerivedFlags.map((f) => (
                      <Badge key={f} tone="neutral">
                        {WBS_FLAG_LABELS[f] ?? f}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                <Card className="p-3">
                  <p className="text-xl font-bold text-primary">{preview?.tasksToCreate.length ?? 0}</p>
                  <p className="text-[11px] text-text-secondary">Sẽ thêm mới</p>
                </Card>
                <Card className="p-3">
                  <p className="text-xl font-bold">{existingTaskRefs.length}</p>
                  <p className="text-[11px] text-text-secondary">Đã có, giữ nguyên</p>
                </Card>
                <Card className="p-3">
                  <p className="text-xl font-bold text-warning">
                    {preview?.tasksPendingConfirmation.length ?? 0}
                  </p>
                  <p className="text-[11px] text-text-secondary">Chờ xác nhận</p>
                </Card>
              </div>

              <div className="divide-y divide-border">
                {Object.keys(PHASE_LABELS)
                  .filter((p) => selectedPhases.includes(p))
                  .map((p) => (
                    <div key={p} className="flex items-center justify-between py-2 text-sm">
                      <span>{PHASE_LABELS[p]}</span>
                      <Badge tone="neutral">{previewCountByPhase.get(p) ?? 0} việc</Badge>
                    </div>
                  ))}
              </div>

              {(preview?.tasksPendingConfirmation.length ?? 0) > 0 && (
                <Card className="p-3.5 bg-warning/10 border-none">
                  <p className="text-xs font-medium text-warning mb-1.5">
                    Cần xác nhận kỹ thuật trước khi thi công
                  </p>
                  {preview!.tasksPendingConfirmation.map((t, i) => (
                    <p key={i} className="text-xs text-warning/90">
                      {t.name} — cần xác nhận: {t.pendingFlags.map((f) => WBS_FLAG_LABELS[f] ?? f).join(", ")}
                    </p>
                  ))}
                </Card>
              )}

              {(preview?.warnings.length ?? 0) > 0 && (
                <Card className="p-3.5 bg-danger/10 border-none">
                  <p className="text-xs text-danger font-medium mb-1">Cảnh báo</p>
                  {preview?.warnings.map((w, i) => (
                    <p key={i} className="text-xs text-danger">
                      {w}
                    </p>
                  ))}
                </Card>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-3">
              <Card className="p-4 text-center">
                <p className="text-sm text-text-secondary mb-1">Sẵn sàng tạo kế hoạch thi công với</p>
                <p className="text-3xl font-bold text-primary">{preview?.tasksToCreate.length ?? 0}</p>
                <p className="text-sm text-text-secondary">công việc mới</p>
                {(preview?.tasksPendingConfirmation.length ?? 0) > 0 && (
                  <p className="text-xs text-warning mt-2">
                    {preview?.tasksPendingConfirmation.length} công việc khác đang chờ xác nhận kỹ thuật
                  </p>
                )}
              </Card>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {step > 1 && (
              <Button variant="outline" className="flex-1" onClick={goBack}>
                Quay lại
              </Button>
            )}
            {step < 6 ? (
              <Button className="flex-1" onClick={goNext}>
                Tiếp tục
              </Button>
            ) : (
              <Button className="flex-1" onClick={handleConfirm}>
                Tạo kế hoạch
              </Button>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
        active ? "bg-primary text-white border-primary" : "bg-surface text-text-secondary border-border"
      )}
    >
      {label}
    </button>
  );
}
