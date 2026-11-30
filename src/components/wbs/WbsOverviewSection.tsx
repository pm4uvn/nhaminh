"use client";

import { useState } from "react";
import { ChevronRight, ClipboardList, ListChecks } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { useAppStore } from "@/lib/store";
import { summarizeWbsProgressByPhase } from "@/lib/wbs-progress";
import { summarizeWbsCostByPhase } from "@/lib/wbs-cost";
import { formatCurrency } from "@/lib/format";
import { WbsWizardSheet } from "./WbsWizardSheet";
import { WbsTaskListSheet } from "./WbsTaskListSheet";

const PHASES = [
  { code: "00", label: "Chuẩn bị xây dựng" },
  { code: "01", label: "Phần thô" },
  { code: "02", label: "Hoàn thiện" },
  { code: "03", label: "Nội thất" },
  { code: "04", label: "Bàn giao & bảo hành" },
];

/**
 * Kế hoạch thi công chi tiết (WBS) — phần bổ sung TRÊN trang /progress, KHÔNG
 * thay thế hero/Gantt/timeline của Stage hiện có. Nếu nhà chưa lập kế hoạch
 * WBS, chỉ hiện 1 CTA gọn; nếu đã có, hiện 5 thẻ giai đoạn.
 */
export function WbsOverviewSection() {
  const wbsProject = useAppStore((s) => s.wbsProject);
  const wbsTasks = useAppStore((s) => s.wbsTasks);
  const wbsTaskMaterials = useAppStore((s) => s.wbsTaskMaterials);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [openPhaseCode, setOpenPhaseCode] = useState<string | "all" | null>(null);

  if (!wbsProject) {
    return (
      <>
        <button
          onClick={() => setWizardOpen(true)}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <ClipboardList size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Lập kế hoạch thi công chi tiết</p>
            <p className="text-xs text-text-secondary truncate">
              Tự động tạo danh sách công việc theo giai đoạn, tầng, phòng
            </p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>
        <WbsWizardSheet open={wizardOpen} onClose={() => setWizardOpen(false)} />
      </>
    );
  }

  const visiblePhases = PHASES.filter((p) => wbsProject.selectedPhases.includes(p.code));

  return (
    <div>
      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
        Kế hoạch thi công chi tiết
      </p>
      <div className="grid grid-cols-1 gap-2">
        {visiblePhases.map((p) => {
          const summary = summarizeWbsProgressByPhase(wbsTasks, p.code);
          const cost = summarizeWbsCostByPhase(wbsTasks, wbsTaskMaterials, p.code);
          return (
            <button key={p.code} onClick={() => setOpenPhaseCode(p.code)} className="text-left">
              <Card className="p-4">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="font-semibold text-[15px]">{p.label}</p>
                  <span className="text-sm font-bold text-primary tabular-nums">
                    {summary.percent ?? "—"}
                    {summary.percent != null && "%"}
                  </span>
                </div>
                <ProgressBar value={summary.percent ?? 0} />
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <Badge tone="neutral">{summary.completedCount}/{summary.totalCount} xong</Badge>
                  {summary.blockedCount > 0 && (
                    <Badge tone="danger">{summary.blockedCount} bị chặn</Badge>
                  )}
                  {summary.pendingInspectionCount > 0 && (
                    <Badge tone="warning">{summary.pendingInspectionCount} chờ nghiệm thu</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-[11px] text-text-secondary">Tiến độ theo số công việc</p>
                  {cost.estimatedCostVnd > 0 && (
                    <p className="text-[11px] font-medium text-text-secondary">
                      Dự toán vật liệu: {formatCurrency(cost.estimatedCostVnd)}
                      {cost.hasIncompleteEstimate && "+"}
                    </p>
                  )}
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      <Button variant="outline" className="w-full mt-2" onClick={() => setOpenPhaseCode("all")}>
        <ListChecks size={16} /> Xem tất cả công việc
      </Button>

      <WbsTaskListSheet
        open={openPhaseCode !== null}
        onClose={() => setOpenPhaseCode(null)}
        phaseCode={openPhaseCode && openPhaseCode !== "all" ? openPhaseCode : undefined}
      />
    </div>
  );
}
