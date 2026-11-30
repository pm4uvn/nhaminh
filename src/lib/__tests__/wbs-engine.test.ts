import { describe, expect, it } from "vitest";
import wbsTemplateJson from "../../../docs/NhaMinh_ClaudeCode_WBS_Requirements/wbs-template.json";
import projectExamplesJson from "../../../docs/NhaMinh_ClaudeCode_WBS_Requirements/project-examples.json";
import {
  ExistingWbsTaskRef,
  WbsExclusionRef,
  WbsGenerationConfig,
  WbsTemplateBundle,
  canCompleteWbsTask,
  generateWbsTasks,
  resolveWbsDependencies,
} from "../wbs-engine";

const bundle = wbsTemplateJson as unknown as WbsTemplateBundle;

interface ProjectExample {
  example_id: string;
  building_type: string;
  selected_phases: string[];
  flags: string[];
  floors: { key: string; name?: string; rooms: { key: string; type: string }[] }[];
  zones: { key: string; type: string }[];
  expected: {
    absent_phases?: string[];
    absent_tasks?: string[];
    task_counts?: Record<string, number>;
  };
}

const examples = projectExamplesJson as unknown as ProjectExample[];

function configFor(example: ProjectExample): WbsGenerationConfig {
  return {
    buildingType: example.building_type,
    selectedPhases: example.selected_phases,
    flags: example.flags,
    floors: example.floors,
    zones: example.zones,
  };
}

function countByName(names: string[], createdTasks: { name: string }[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const name of names) {
    counts[name] = createdTasks.filter((t) => t.name === name).length;
  }
  return counts;
}

describe("generateWbsTasks — AC01-AC03 từ project-examples.json", () => {
  for (const example of examples) {
    it(`${example.example_id}: khớp expected.absent_phases / absent_tasks / task_counts`, () => {
      const result = generateWbsTasks(bundle, configFor(example), [], []);

      if (example.expected.absent_phases) {
        for (const phase of example.expected.absent_phases) {
          expect(result.tasksToCreate.some((t) => t.phaseCode === phase)).toBe(false);
        }
      }

      if (example.expected.absent_tasks) {
        for (const name of example.expected.absent_tasks) {
          expect(result.tasksToCreate.some((t) => t.name === name)).toBe(false);
        }
      }

      if (example.expected.task_counts) {
        const names = Object.keys(example.expected.task_counts);
        expect(countByName(names, result.tasksToCreate)).toEqual(example.expected.task_counts);
      }
    });
  }
});

describe("generateWbsTasks — AC04 idempotency", () => {
  const singleStorey = examples.find((e) => e.example_id === "single_storey")!;
  const config = configFor(singleStorey);

  it("gọi lại generate 2 lần không tạo task trùng, task đã có được giữ nguyên (caller không đụng vào)", () => {
    const firstRun = generateWbsTasks(bundle, config, [], []);
    expect(firstRun.tasksToCreate.length).toBeGreaterThan(0);

    // Giả lập caller đã insert toàn bộ kết quả lần 1 thành "existingTasks".
    const existingAfterFirstRun: ExistingWbsTaskRef[] = firstRun.tasksToCreate.map((t) => ({
      templateCode: t.templateCode,
      sourceLocationKey: t.sourceLocationKey,
    }));

    const secondRun = generateWbsTasks(bundle, config, existingAfterFirstRun, []);
    expect(secondRun.tasksToCreate).toHaveLength(0);
  });

  it("task bị người dùng xoá (exclusion) không bị hồi sinh ở lần generate sau", () => {
    const firstRun = generateWbsTasks(bundle, config, [], []);
    const deletedTask = firstRun.tasksToCreate[0];

    const remainingExisting: ExistingWbsTaskRef[] = firstRun.tasksToCreate
      .filter((t) => t !== deletedTask)
      .map((t) => ({ templateCode: t.templateCode, sourceLocationKey: t.sourceLocationKey }));
    const exclusions: WbsExclusionRef[] = [
      { templateCode: deletedTask.templateCode, sourceLocationKey: deletedTask.sourceLocationKey },
    ];

    const secondRun = generateWbsTasks(bundle, config, remainingExisting, exclusions);
    expect(
      secondRun.tasksToCreate.some(
        (t) =>
          t.templateCode === deletedTask.templateCode &&
          t.sourceLocationKey === deletedTask.sourceLocationKey
      )
    ).toBe(false);
  });
});

describe("generateWbsTasks — quy tắc cơ bản", () => {
  it("task repeat_scope=project chỉ sinh đúng 1 lần dù có nhiều tầng/phòng", () => {
    const townhouse = examples.find((e) => e.example_id === "townhouse")!;
    const config = configFor(townhouse);
    const result = generateWbsTasks(bundle, config, [], []);
    const projectScopeTemplates = bundle.tasks.filter((t) => t.repeat_scope === "project");
    for (const template of projectScopeTemplates) {
      const count = result.tasksToCreate.filter((t) => t.templateCode === template.code).length;
      expect(count).toBeLessThanOrEqual(1);
    }
  });

  it("không sinh task nào ngoài selectedPhases", () => {
    const apartment = examples.find((e) => e.example_id === "apartment")!;
    const config = configFor(apartment);
    const result = generateWbsTasks(bundle, config, [], []);
    for (const task of result.tasksToCreate) {
      expect(config.selectedPhases).toContain(task.phaseCode);
    }
  });
});

describe("generateWbsTasks — flag chưa xác nhận (pendingFlags)", () => {
  const singleStorey = examples.find((e) => e.example_id === "single_storey")!;

  it("task bị chặn bởi flag đang chờ xác nhận rơi vào tasksPendingConfirmation, không vào tasksToCreate", () => {
    const config: WbsGenerationConfig = {
      ...configFor(singleStorey),
      flags: [...configFor(singleStorey).flags, "new_structure"],
      pendingFlags: ["pile_foundation"],
    };
    const result = generateWbsTasks(bundle, config, [], []);
    expect(result.tasksToCreate.some((t) => t.templateCode === "01.02.01")).toBe(false);
    expect(
      result.tasksPendingConfirmation.some((t) => t.templateCode === "01.02.01")
    ).toBe(true);
  });

  it("task bị chặn bởi flag KHÔNG nằm trong pendingFlags vẫn bị loại hẳn như trước (không pending)", () => {
    const config: WbsGenerationConfig = {
      ...configFor(singleStorey),
      flags: [...configFor(singleStorey).flags, "new_structure"],
      pendingFlags: [],
    };
    const result = generateWbsTasks(bundle, config, [], []);
    expect(result.tasksToCreate.some((t) => t.templateCode === "01.02.01")).toBe(false);
    expect(result.tasksPendingConfirmation).toHaveLength(0);
  });
});

describe("resolveWbsDependencies — AC06", () => {
  it("chỉ nối phụ thuộc khi cả predecessor và successor đều tồn tại cùng 1 vị trí (same_location)", () => {
    const townhouse = examples.find((e) => e.example_id === "townhouse")!;
    const result = generateWbsTasks(bundle, configFor(townhouse), [], []);
    const allTaskKeys: ExistingWbsTaskRef[] = result.tasksToCreate.map((t) => ({
      templateCode: t.templateCode,
      sourceLocationKey: t.sourceLocationKey,
    }));

    const depResult = resolveWbsDependencies(bundle, allTaskKeys);

    expect(depResult.dependenciesToCreate.length).toBeGreaterThan(0);
    for (const dep of depResult.dependenciesToCreate) {
      // Predecessor và successor được khớp cùng source_location_key — không
      // tự nối nhầm 2 vị trí khác nhau (vd WC tầng 1 với WC tầng 2).
      expect(
        allTaskKeys.some(
          (t) => t.templateCode === dep.predecessorTemplateCode && t.sourceLocationKey === dep.sourceLocationKey
        )
      ).toBe(true);
      expect(
        allTaskKeys.some(
          (t) => t.templateCode === dep.successorTemplateCode && t.sourceLocationKey === dep.sourceLocationKey
        )
      ).toBe(true);
    }
  });

  it("không tự nối (không trả về cạnh nào) khi 1 trong 2 đầu không tồn tại", () => {
    const result = resolveWbsDependencies(bundle, [
      { templateCode: "01.03.04", sourceLocationKey: "project" },
      // thiếu successor "01.03.07" cho cùng vị trí
    ]);
    expect(result.dependenciesToCreate).toHaveLength(0);
  });
});

describe("canCompleteWbsTask — AC07", () => {
  it("task không yêu cầu nghiệm thu luôn được phép hoàn thành", () => {
    expect(canCompleteWbsTask(false, []).allowed).toBe(true);
  });

  it("task yêu cầu nghiệm thu bị chặn khi còn hạng mục bắt buộc ở trạng thái pending/fail", () => {
    expect(
      canCompleteWbsTask(true, [{ required: true, status: "pending" }]).allowed
    ).toBe(false);
    expect(
      canCompleteWbsTask(true, [{ required: true, status: "fail" }]).allowed
    ).toBe(false);
  });

  it("not_applicable không kèm lý do vẫn bị coi là chưa đạt", () => {
    expect(
      canCompleteWbsTask(true, [{ required: true, status: "not_applicable" }]).allowed
    ).toBe(false);
  });

  it("được phép hoàn thành khi mọi hạng mục bắt buộc đã pass hoặc not_applicable kèm lý do", () => {
    expect(
      canCompleteWbsTask(true, [
        { required: true, status: "pass" },
        { required: true, status: "not_applicable", naReason: "Không có hạng mục này" },
        { required: false, status: "pending" },
      ]).allowed
    ).toBe(true);
  });
});
