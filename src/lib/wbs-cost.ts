import { WbsTask, WbsTaskMaterial } from "./types";

/**
 * Dự toán = tổng (đơn giá snapshot × số lượng) của vật liệu đã gắn vào task —
 * KHÔNG phải chi phí thực tế đã chi (chưa nối với Expense ở vòng này). Thiếu
 * số lượng (quantity) thì bỏ qua dòng đó khỏi tổng thay vì coi là 0, để
 * không hiển thị dự toán thấp giả tạo khi người dùng chưa nhập khối lượng.
 */
export interface WbsCostSummary {
  estimatedCostVnd: number;
  /** true nếu có >=1 vật liệu gắn vào nhưng thiếu quantity nên không tính được vào tổng. */
  hasIncompleteEstimate: boolean;
  materialCount: number;
}

export function summarizeWbsCost(
  tasks: WbsTask[],
  materials: WbsTaskMaterial[]
): WbsCostSummary {
  const taskIds = new Set(tasks.map((t) => t.id));
  const relevant = materials.filter((m) => taskIds.has(m.taskId));
  let estimatedCostVnd = 0;
  let hasIncompleteEstimate = false;
  for (const m of relevant) {
    if (m.priceSnapshot == null) continue;
    if (m.quantity == null) {
      hasIncompleteEstimate = true;
      continue;
    }
    estimatedCostVnd += m.priceSnapshot * m.quantity;
  }
  return { estimatedCostVnd, hasIncompleteEstimate, materialCount: relevant.length };
}

export function summarizeWbsCostByPhase(
  tasks: WbsTask[],
  materials: WbsTaskMaterial[],
  phaseCode: string
): WbsCostSummary {
  return summarizeWbsCost(
    tasks.filter((t) => t.phaseCode === phaseCode),
    materials
  );
}
