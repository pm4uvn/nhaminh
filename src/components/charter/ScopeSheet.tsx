"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { NumberField } from "./NumberField";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { FloorPlanEditor } from "./FloorPlanEditor";
import { PermitScanSheet, PermitScanValues } from "./PermitScanSheet";
import { useAppStore } from "@/lib/store";
import { ScopeArea } from "@/lib/types";
import { SCOPE_AREA_LABEL } from "@/lib/project-charter";
import { totalFloorsAreaM2 } from "@/lib/room-plan";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const SCOPE_AREA_OPTIONS = Object.keys(SCOPE_AREA_LABEL) as ScopeArea[];

const MAX_AREA_M2 = 100_000;
const MAX_FLOORS = 50;
const MAX_ROOMS = 50;

export function ScopeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const charter = useAppStore((s) => s.projectCharter);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);
  const updateCharterScope = useAppStore((s) => s.updateCharterScope);
  const updateHomeProfile = useAppStore((s) => s.updateHomeProfile);
  const generateFloorsFromCounts = useAppStore((s) => s.generateFloorsFromCounts);

  const isNewBuild = homeProfile?.type === "new";
  // Khi đã có tầng, số phòng ngủ/vệ sinh tự tính từ "Bố trí phòng theo từng
  // tầng" — tránh người dùng phải nhập trùng ở 2 chỗ.
  const hasFloorPlan = floors.length > 0;
  const floorBedroomCount = rooms.filter((r) => r.kind === "bedroom").length;
  const floorBathroomCount = rooms.filter((r) => r.kind === "bathroom").length;
  // Tương tự — nếu đã nhập diện tích cho từng tầng thì tự cộng tổng, khỏi
  // phải nhập lại "Tổng diện tích sàn dự kiến" một lần nữa.
  const floorsTotalArea = totalFloorsAreaM2(floors);
  const hasFloorArea = hasFloorPlan && floorsTotalArea !== undefined;

  const [landAreaM2, setLandAreaM2] = useState<number | undefined>(undefined);
  const [groundFloorAreaM2, setGroundFloorAreaM2] = useState<number | undefined>(undefined);
  const [totalFloorAreaM2, setTotalFloorAreaM2] = useState<number | undefined>(undefined);
  const [aboveGroundFloors, setAboveGroundFloors] = useState<number | undefined>(undefined);
  const [basementFloors, setBasementFloors] = useState<number | undefined>(undefined);
  const [bedrooms, setBedrooms] = useState<number | undefined>(undefined);
  const [bathrooms, setBathrooms] = useState<number | undefined>(undefined);
  const [style, setStyle] = useState("");
  const [scopeIncluded, setScopeIncluded] = useState<ScopeArea[]>([]);
  const [scopeExcludedNote, setScopeExcludedNote] = useState("");
  const [renovationAreaNote, setRenovationAreaNote] = useState("");

  const [confirmLeave, setConfirmLeave] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [permitScanOpen, setPermitScanOpen] = useState(false);

  const applyPermitScan = (values: PermitScanValues) => {
    if (values.representative) updateHomeProfile({ representative: values.representative });
    if (values.landAreaM2 !== undefined) setLandAreaM2(values.landAreaM2);
    if (values.groundFloorAreaM2 !== undefined) setGroundFloorAreaM2(values.groundFloorAreaM2);
    if (values.totalFloorAreaM2 !== undefined) setTotalFloorAreaM2(values.totalFloorAreaM2);
    if (values.aboveGroundFloors !== undefined) setAboveGroundFloors(values.aboveGroundFloors);
    if (values.basementFloors !== undefined) setBasementFloors(values.basementFloors);

    if (values.aboveGroundFloors !== undefined || values.basementFloors !== undefined) {
      const created = generateFloorsFromCounts(
        values.aboveGroundFloors,
        values.basementFloors,
        values.totalFloorAreaM2
      );
      if (created) {
        notify.success(
          "Đã tự tạo các tầng theo giấy phép — vào \"Bố trí phòng theo từng tầng\" để thêm số phòng."
        );
      }
    }
  };

  useEffect(() => {
    if (open) {
      const scope = charter?.scope;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setLandAreaM2(scope?.landAreaM2);
      setGroundFloorAreaM2(scope?.groundFloorAreaM2);
      setTotalFloorAreaM2(scope?.totalFloorAreaM2);
      setAboveGroundFloors(scope?.aboveGroundFloors);
      setBasementFloors(scope?.basementFloors);
      setBedrooms(scope?.bedrooms);
      setBathrooms(scope?.bathrooms);
      setStyle(scope?.style ?? "");
      setScopeIncluded(scope?.scopeIncluded ?? []);
      setScopeExcludedNote(scope?.scopeExcludedNote ?? "");
      setRenovationAreaNote(scope?.renovationAreaNote ?? "");
      setErrors({});
    }
  }, [open, charter]);

  const isDirty = useMemo(() => {
    const scope = charter?.scope;
    return (
      landAreaM2 !== scope?.landAreaM2 ||
      groundFloorAreaM2 !== scope?.groundFloorAreaM2 ||
      totalFloorAreaM2 !== scope?.totalFloorAreaM2 ||
      aboveGroundFloors !== scope?.aboveGroundFloors ||
      basementFloors !== scope?.basementFloors ||
      bedrooms !== scope?.bedrooms ||
      bathrooms !== scope?.bathrooms ||
      style !== (scope?.style ?? "") ||
      JSON.stringify(scopeIncluded) !== JSON.stringify(scope?.scopeIncluded ?? []) ||
      scopeExcludedNote !== (scope?.scopeExcludedNote ?? "") ||
      renovationAreaNote !== (scope?.renovationAreaNote ?? "")
    );
  }, [
    charter,
    landAreaM2,
    groundFloorAreaM2,
    totalFloorAreaM2,
    aboveGroundFloors,
    basementFloors,
    bedrooms,
    bathrooms,
    style,
    scopeIncluded,
    scopeExcludedNote,
    renovationAreaNote,
  ]);

  const attemptClose = () => {
    if (isDirty) setConfirmLeave(true);
    else onClose();
  };

  const toggleScope = (a: ScopeArea) => {
    setScopeIncluded(
      scopeIncluded.includes(a) ? scopeIncluded.filter((x) => x !== a) : [...scopeIncluded, a]
    );
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    const positiveArea = (v: number | undefined, key: string) => {
      if (v !== undefined && (v <= 0 || v > MAX_AREA_M2)) {
        e[key] = `Diện tích phải lớn hơn 0 và không vượt quá ${MAX_AREA_M2.toLocaleString("vi-VN")} m².`;
      }
    };
    positiveArea(landAreaM2, "landAreaM2");
    positiveArea(groundFloorAreaM2, "groundFloorAreaM2");
    if (!hasFloorArea) positiveArea(totalFloorAreaM2, "totalFloorAreaM2");
    if (aboveGroundFloors !== undefined && (aboveGroundFloors < 1 || aboveGroundFloors > MAX_FLOORS)) {
      e.aboveGroundFloors = `Số tầng nổi phải từ 1 đến ${MAX_FLOORS}.`;
    }
    if (basementFloors !== undefined && (basementFloors < 0 || basementFloors > MAX_FLOORS)) {
      e.basementFloors = `Số tầng hầm phải từ 0 đến ${MAX_FLOORS}.`;
    }
    if (!hasFloorPlan && bedrooms !== undefined && (bedrooms < 0 || bedrooms > MAX_ROOMS)) {
      e.bedrooms = `Số phòng ngủ phải từ 0 đến ${MAX_ROOMS}.`;
    }
    if (!hasFloorPlan && bathrooms !== undefined && (bathrooms < 0 || bathrooms > MAX_ROOMS)) {
      e.bathrooms = `Số phòng vệ sinh phải từ 0 đến ${MAX_ROOMS}.`;
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    try {
      updateCharterScope({
        landAreaM2,
        groundFloorAreaM2,
        totalFloorAreaM2: hasFloorArea ? floorsTotalArea : totalFloorAreaM2,
        aboveGroundFloors,
        basementFloors,
        bedrooms: hasFloorPlan ? floorBedroomCount : bedrooms,
        bathrooms: hasFloorPlan ? floorBathroomCount : bathrooms,
        style: style.trim() || undefined,
        scopeIncluded,
        scopeExcludedNote: scopeExcludedNote.trim() || undefined,
        renovationAreaNote: renovationAreaNote.trim() || undefined,
      });
      notify.success("Đã lưu");
      onClose();
    } catch {
      notify.error("Lưu không thành công, thử lại nhé.");
    }
  };

  return (
    <>
      <Sheet open={open} onClose={attemptClose} title="Quy mô công trình">
        <div className="space-y-5 pt-1">
          <button
            type="button"
            onClick={() => setPermitScanOpen(true)}
            className="w-full flex items-center gap-3 bg-primary-light rounded-2xl px-4 py-3 text-left"
          >
            <div className="h-9 w-9 rounded-xl bg-surface text-primary-dark flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-primary-dark">Quét giấy phép xây dựng (AI)</p>
              <p className="text-xs text-primary-dark/70">Tự điền diện tích, số tầng từ ảnh chụp</p>
            </div>
          </button>

          <NumberField
            label="Diện tích đất"
            suffix="m²"
            value={landAreaM2}
            onChange={setLandAreaM2}
            error={errors.landAreaM2}
          />

          {isNewBuild && (
            <>
              <NumberField
                label="Diện tích xây dựng tầng trệt"
                suffix="m²"
                value={groundFloorAreaM2}
                onChange={setGroundFloorAreaM2}
                error={errors.groundFloorAreaM2}
              />
              {hasFloorArea ? (
                <div className="rounded-2xl bg-surface-2 px-4 py-3 text-sm">
                  <span className="text-text-secondary">Tổng diện tích sàn (tự tính theo tầng): </span>
                  <span className="font-medium">{floorsTotalArea?.toLocaleString("vi-VN")} m²</span>
                </div>
              ) : (
                <NumberField
                  label="Tổng diện tích sàn dự kiến"
                  suffix="m²"
                  value={totalFloorAreaM2}
                  onChange={setTotalFloorAreaM2}
                  error={errors.totalFloorAreaM2}
                />
              )}
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label="Số tầng nổi"
                  integer
                  value={aboveGroundFloors}
                  onChange={setAboveGroundFloors}
                  error={errors.aboveGroundFloors}
                />
                <NumberField
                  label="Số tầng hầm"
                  integer
                  value={basementFloors}
                  onChange={setBasementFloors}
                  error={errors.basementFloors}
                />
              </div>
            </>
          )}

          {!isNewBuild && (
            <div>
              <FieldLabel optional>Khu vực và diện tích thực hiện</FieldLabel>
              <Textarea
                placeholder="Ví dụ: Sửa toàn bộ tầng 2, khoảng 60m²"
                value={renovationAreaNote}
                onChange={(e) => setRenovationAreaNote(e.target.value)}
              />
            </div>
          )}

          <div>
            <FieldLabel optional>Bố trí phòng theo từng tầng</FieldLabel>
            <FloorPlanEditor />
          </div>

          {hasFloorPlan ? (
            <div className="rounded-2xl bg-surface-2 px-4 py-3 text-sm">
              <span className="text-text-secondary">Số phòng ngủ / vệ sinh (tự tính theo tầng): </span>
              <span className="font-medium">
                {floorBedroomCount} / {floorBathroomCount}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Số phòng ngủ"
                integer
                value={bedrooms}
                onChange={setBedrooms}
                error={errors.bedrooms}
              />
              <NumberField
                label="Số phòng vệ sinh"
                integer
                value={bathrooms}
                onChange={setBathrooms}
                error={errors.bathrooms}
              />
            </div>
          )}

          <div>
            <FieldLabel optional>Phong cách mong muốn</FieldLabel>
            <Input
              placeholder="Ví dụ: Hiện đại tối giản"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            />
          </div>

          <div>
            <FieldLabel optional>Phạm vi thực hiện</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {SCOPE_AREA_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleScope(a)}
                  className={cn(
                    "text-xs font-medium px-3 py-1.5 rounded-full",
                    scopeIncluded.includes(a)
                      ? "bg-primary text-white"
                      : "bg-surface-2 text-text-secondary"
                  )}
                >
                  {SCOPE_AREA_LABEL[a]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel optional>Những phần không nằm trong phạm vi</FieldLabel>
            <Textarea
              placeholder="Ví dụ: Không bao gồm nội thất rời và cảnh quan ngoài nhà"
              value={scopeExcludedNote}
              onChange={(e) => setScopeExcludedNote(e.target.value)}
            />
          </div>

          <Button className="w-full" size="lg" onClick={handleSave}>
            Lưu
          </Button>
        </div>
      </Sheet>

      <PermitScanSheet
        open={permitScanOpen}
        onClose={() => setPermitScanOpen(false)}
        onApply={applyPermitScan}
      />

      <UnsavedChangesDialog
        open={confirmLeave}
        onDiscard={() => {
          setConfirmLeave(false);
          onClose();
        }}
        onKeepEditing={() => setConfirmLeave(false)}
      />
    </>
  );
}
