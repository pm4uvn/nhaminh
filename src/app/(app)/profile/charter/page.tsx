"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, FileText, Target, Ruler, Milestone, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { BasicInfoSheet } from "@/components/charter/BasicInfoSheet";
import { GoalsSheet } from "@/components/charter/GoalsSheet";
import { ScopeSheet } from "@/components/charter/ScopeSheet";
import { PhaseEditSheet } from "@/components/charter/PhaseEditSheet";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/format";
import { stageProgress } from "@/lib/calculations";
import {
  PRIORITY_LABEL,
  PURPOSE_LABEL,
  SCOPE_AREA_LABEL,
  charterCompleteness,
} from "@/lib/project-charter";
import { totalFloorsAreaM2 } from "@/lib/room-plan";
import { JourneyPhase, StageStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = {
  new: "Xây nhà mới",
  renovate: "Sửa chữa / cải tạo",
  interior: "Hoàn thiện nội thất",
};

const STATUS_BADGE: Record<StageStatus, { label: string; tone: "neutral" | "primary" | "success" }> = {
  todo: { label: "Chưa bắt đầu", tone: "neutral" },
  doing: { label: "Đang thực hiện", tone: "primary" },
  done: { label: "Hoàn thành", tone: "success" },
};

function Missing() {
  return <span className="text-text-secondary">Chưa bổ sung</span>;
}

function GroupHeader({
  icon: Icon,
  title,
  onEdit,
}: {
  icon: typeof FileText;
  title: string;
  onEdit?: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-text-secondary" />
        <h3 className="font-semibold text-[15px]">{title}</h3>
      </div>
      {onEdit && (
        <button
          onClick={onEdit}
          aria-label={`Sửa ${title}`}
          className="h-8 w-8 rounded-full flex items-center justify-center bg-surface-2 hover:bg-border"
        >
          <Pencil size={14} />
        </button>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-text-secondary shrink-0">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

export default function ProjectCharterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const homeProfile = useAppStore((s) => s.homeProfile);
  const charter = useAppStore((s) => s.projectCharter);
  const stages = useAppStore((s) => s.stages);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);
  const ensureProjectCharter = useAppStore((s) => s.ensureProjectCharter);

  const [basicOpen, setBasicOpen] = useState(false);
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<JourneyPhase | null>(null);

  useEffect(() => {
    ensureProjectCharter();
  }, [ensureProjectCharter]);

  useEffect(() => {
    // Cho phép các màn hình khác (vd chọn khu vực ở Nhật ký/Bằng chứng) điều
    // hướng thẳng tới "Quy mô công trình" thay vì chỉ tới trang Kế hoạch ngôi
    // nhà, để người dùng không phải tự tìm nút sửa.
    if (searchParams.get("openScope") === "1") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mở sheet theo query param lúc vào trang, chỉ chạy 1 lần
      setScopeOpen(true);
      router.replace("/profile/charter");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ cần đọc query param lúc vào trang
  }, []);

  const completeness = charterCompleteness(homeProfile, charter);
  const goals = charter?.goals;
  const scope = charter?.scope;
  const phases = charter?.journeyPhases ?? [];

  // Khi đã có "Bố trí phòng theo từng tầng" (vd thiết lập lúc onboarding),
  // số phòng ngủ/vệ sinh và tổng diện tích sàn tự tính từ dữ liệu phòng/tầng
  // thật — khớp với cách ScopeSheet hiển thị khi sửa, tránh hiện "Chưa bổ
  // sung" dù người dùng đã nhập đủ qua đường khác (không qua 2 ô nhập tổng).
  const hasFloorPlan = floors.length > 0;
  const floorBedroomCount = rooms.filter((r) => r.kind === "bedroom").length;
  const floorBathroomCount = rooms.filter((r) => r.kind === "bathroom").length;
  const floorsTotalAreaM2 = totalFloorsAreaM2(floors);
  const bedrooms = hasFloorPlan ? floorBedroomCount : scope?.bedrooms;
  const bathrooms = hasFloorPlan ? floorBathroomCount : scope?.bathrooms;
  const totalFloorAreaM2 = floorsTotalAreaM2 ?? scope?.totalFloorAreaM2;

  return (
    <div className="pb-6">
      <PageHeader
        title="Kế hoạch ngôi nhà"
        onBack
        subtitle="Thông tin, mục tiêu, quy mô và các giai đoạn của ngôi nhà"
      />

      <div className="px-5 space-y-5">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">Mức độ đầy đủ hồ sơ</p>
            <span className="text-sm font-semibold tabular-nums">{completeness.percent}%</span>
          </div>
          <ProgressBar value={completeness.percent} />
          <p className="text-xs text-text-secondary mt-2">
            Chỉ phản ánh bạn đã điền bao nhiêu thông tin, không phải mức độ sẵn sàng thi công.
          </p>
        </Card>

        <Card className="p-4">
          <GroupHeader icon={FileText} title="Thông tin cơ bản" onEdit={() => setBasicOpen(true)} />
          <div className="divide-y divide-border">
            <Row label="Tên công trình" value={homeProfile?.name || <Missing />} />
            <Row label="Loại dự án" value={homeProfile ? TYPE_LABEL[homeProfile.type] : <Missing />} />
            <Row
              label="Địa điểm"
              value={homeProfile?.location?.address ?? (homeProfile?.location ? "Đã chọn trên bản đồ" : <Missing />)}
            />
            <Row label="Người đại diện" value={homeProfile?.representative || <Missing />} />
            <Row label="Ngày bắt đầu dự kiến" value={homeProfile?.startDate ? formatDate(homeProfile.startDate) : <Missing />} />
            <Row label="Ngày hoàn thành mong muốn" value={homeProfile?.targetEndDate ? formatDate(homeProfile.targetEndDate) : <Missing />} />
            <Row label="Tổng ngân sách" value={homeProfile?.budget ? formatCurrency(homeProfile.budget) : <Missing />} />
            <Row label="Khoản dự phòng" value={homeProfile?.contingency ? formatCurrency(homeProfile.contingency) : <Missing />} />
          </div>
        </Card>

        <Card className="p-4">
          <GroupHeader icon={Target} title="Mục tiêu dự án" onEdit={() => setGoalsOpen(true)} />
          <div className="divide-y divide-border">
            <Row
              label="Mục đích sử dụng"
              value={goals?.purpose ? (goals.purpose === "other" ? goals.purposeOther || PURPOSE_LABEL.other : PURPOSE_LABEL[goals.purpose]) : <Missing />}
            />
            <Row label="Số người dự kiến" value={goals?.expectedOccupants ?? <Missing />} />
          </div>
          {goals?.familyExpectations && (
            <p className="text-sm text-text-secondary mt-3 leading-relaxed">{goals.familyExpectations}</p>
          )}
          {goals && goals.priorities.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {goals.priorities.map((p, i) => (
                <Badge key={p} tone="primary">
                  {i + 1}. {PRIORITY_LABEL[p]}
                </Badge>
              ))}
            </div>
          )}
          {goals && goals.mustHaves.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-text-secondary mb-1.5">Điều nhất định phải có</p>
              <ul className="space-y-1">
                {goals.mustHaves.map((m) => (
                  <li key={m.id} className="text-sm flex items-start gap-1.5">
                    <Check size={14} className="text-success mt-0.5 shrink-0" />
                    {m.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {goals && goals.completionCriteria.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-text-secondary mb-1.5">Tiêu chí hoàn thành</p>
              <ul className="space-y-1">
                {goals.completionCriteria.map((c) => (
                  <li key={c.id} className="text-sm flex items-start gap-1.5">
                    <Check size={14} className="text-success mt-0.5 shrink-0" />
                    {c.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <GroupHeader icon={Ruler} title="Quy mô công trình" onEdit={() => setScopeOpen(true)} />
          <div className="divide-y divide-border">
            <Row label="Diện tích đất" value={scope?.landAreaM2 ? `${scope.landAreaM2} m²` : <Missing />} />
            {homeProfile?.type === "new" && (
              <>
                <Row label="Diện tích tầng trệt" value={scope?.groundFloorAreaM2 ? `${scope.groundFloorAreaM2} m²` : <Missing />} />
                <Row label="Tổng diện tích sàn" value={totalFloorAreaM2 ? `${totalFloorAreaM2} m²` : <Missing />} />
                <Row label="Số tầng nổi / hầm" value={scope?.aboveGroundFloors ? `${scope.aboveGroundFloors} nổi / ${scope.basementFloors ?? 0} hầm` : <Missing />} />
              </>
            )}
            {homeProfile?.type !== "new" && (
              <Row label="Khu vực thực hiện" value={scope?.renovationAreaNote || <Missing />} />
            )}
            <Row label="Số phòng ngủ / vệ sinh" value={bedrooms != null ? `${bedrooms} / ${bathrooms ?? 0}` : <Missing />} />
            <Row label="Phong cách" value={scope?.style || <Missing />} />
          </div>
          {scope && scope.scopeIncluded.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {scope.scopeIncluded.map((a) => (
                <Badge key={a} tone="neutral">
                  {SCOPE_AREA_LABEL[a]}
                </Badge>
              ))}
            </div>
          )}
          {scope?.scopeExcludedNote && (
            <p className="text-sm text-text-secondary mt-3 leading-relaxed">
              Không bao gồm: {scope.scopeExcludedNote}
            </p>
          )}
        </Card>

        <Card className="p-4">
          <GroupHeader icon={Milestone} title="Các giai đoạn dự án" />
          <div className="space-y-2">
            {phases
              .sort((a, b) => a.order - b.order)
              .map((phase) => {
                const badge = STATUS_BADGE[phase.status];
                const isCurrent = charter?.currentPhaseId === phase.id;
                const linkedProgress =
                  phase.linkedStageIds && phase.linkedStageIds.length > 0
                    ? Math.round(
                        phase.linkedStageIds
                          .map((id) => stages.find((s) => s.id === id))
                          .filter((s): s is NonNullable<typeof s> => !!s)
                          .reduce((sum, s) => sum + stageProgress(s), 0) /
                          Math.max(phase.linkedStageIds.length, 1)
                      )
                    : null;
                return (
                  <button
                    key={phase.id}
                    onClick={() => setEditingPhase(phase)}
                    className={cn(
                      "w-full text-left rounded-xl border px-3 py-2.5",
                      phase.applicable ? "border-border bg-surface" : "border-border bg-surface-2 opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{phase.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrent && <Badge tone="primary">Hiện tại</Badge>}
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </div>
                    </div>
                    {!phase.applicable && (
                      <p className="text-xs text-text-secondary mt-1">Không áp dụng cho dự án này</p>
                    )}
                    {(phase.startDate || phase.endDate) && (
                      <p className="text-xs text-text-secondary mt-1">
                        {phase.startDate ? formatDate(phase.startDate) : "?"} –{" "}
                        {phase.endDate ? formatDate(phase.endDate) : "?"}
                      </p>
                    )}
                    {linkedProgress != null && (
                      <p className="text-xs text-text-secondary mt-1">
                        Tiến độ thi công liên quan: {linkedProgress}%
                      </p>
                    )}
                  </button>
                );
              })}
          </div>
        </Card>
      </div>

      <BasicInfoSheet open={basicOpen} onClose={() => setBasicOpen(false)} />
      <GoalsSheet open={goalsOpen} onClose={() => setGoalsOpen(false)} />
      <ScopeSheet open={scopeOpen} onClose={() => setScopeOpen(false)} />
      <PhaseEditSheet phase={editingPhase} onClose={() => setEditingPhase(null)} />
    </div>
  );
}
