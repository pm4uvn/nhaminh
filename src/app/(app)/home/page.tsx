"use client";

import { TrendingUp } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProgressCard } from "@/components/dashboard/ProgressCard";
import { BudgetSummary } from "@/components/dashboard/BudgetSummary";
import { TaskListCard } from "@/components/dashboard/TaskListCard";
import { IssueBanner } from "@/components/dashboard/IssueBanner";
import { QuickActionsRow } from "@/components/dashboard/QuickActionsRow";
import { TodayCard } from "@/components/dashboard/TodayCard";
import { BudgetPaceBanner } from "@/components/dashboard/BudgetPaceBanner";
import { PaymentReminderBanner } from "@/components/dashboard/PaymentReminderBanner";
import { MonthlyRecapEntryCard } from "@/components/recap/MonthlyRecapEntryCard";
import { EvidenceEntryCard } from "@/components/evidence/EvidenceEntryCard";
import { CommunityEntryCard } from "@/components/community/CommunityEntryCard";
import { ShortcutTile } from "@/components/dashboard/ShortcutTile";

export default function HomePage() {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const stages = useAppStore((s) => s.stages);
  const expenses = useAppStore((s) => s.expenses);
  const tasks = useAppStore((s) => s.tasks);
  const journal = useAppStore((s) => s.journal);
  const evidenceRecords = useAppStore((s) => s.evidenceRecords);

  const unresolvedIssues = journal.filter(
    (j) => j.isIssue && j.issueStatus !== "resolved"
  ).length;

  return (
    <div className="pb-6">
      <DashboardHeader homeName={homeProfile?.name ?? "Nhà của tôi"} />

      <div className="px-5 space-y-4">
        <TodayCard />
        <ProgressCard stages={stages} startDate={homeProfile?.startDate} />
        <BudgetSummary budget={homeProfile?.budget ?? 0} expenses={expenses} />
        <BudgetPaceBanner stages={stages} budget={homeProfile?.budget ?? 0} expenses={expenses} />
        <PaymentReminderBanner stages={stages} budget={homeProfile?.budget ?? 0} />
        <IssueBanner count={unresolvedIssues} />
        <TaskListCard tasks={tasks} />

        <div>
          <h2 className="text-[15px] font-semibold mb-2 px-1">Khám phá thêm</h2>
          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1">
            <EvidenceEntryCard
              variant="tile"
              count={evidenceRecords.reduce((sum, e) => sum + e.pins.length, 0)}
            />
            <MonthlyRecapEntryCard variant="tile" />
            <CommunityEntryCard variant="tile" />
            <ShortcutTile
              href="/prices"
              icon={TrendingUp}
              label="Bảng giá VLXD"
              tone="bg-terracotta/15 text-terracotta"
            />
          </div>
        </div>

        <div>
          <h2 className="text-[15px] font-semibold mb-2 px-1">Thao tác nhanh</h2>
          <QuickActionsRow />
        </div>
      </div>
    </div>
  );
}
