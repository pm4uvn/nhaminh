import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { idbStorage } from "./idb-storage";
import {
  AppState,
  BankAccount,
  ChecklistItem,
  Contact,
  ContactReview,
  ContractRecord,
  DocumentRecord,
  EvidenceRecord,
  Expense,
  Floor,
  HomeLocation,
  HomeProfile,
  IssueStatus,
  JournalEntry,
  JourneyPhase,
  Material,
  ProjectGoals,
  ProjectScope,
  ProjectType,
  RoomKind,
  Stage,
  Task,
  UserRole,
  WbsLocation,
  WbsProject,
  WbsTask,
  WbsTaskChecklistItem,
  WbsTaskDependency,
  WbsTaskExclusion,
  WbsTaskMaterial,
} from "./types";
import {
  canCompleteWbsTask,
  generateWbsTasks,
  resolveWbsDependencies,
  WbsGenerationFloorInput,
  WbsGenerationZoneInput,
  WbsTemplateBundle,
} from "./wbs-engine";
import { expenseCategoryForStageOrder } from "./payment-schedule";
import { buildDefaultCharter, buildJourneyPhases } from "./project-charter";
import {
  defaultSplitAreaM2,
  generatedFloorNames,
  isRoomReferenced,
  rebalanceAfterManualEdit,
  rebalanceFloorRoomAreas,
  roomNameForIndex,
  roomsOfKindOnFloor,
} from "./room-plan";
import {
  mockBankAccounts,
  mockContacts,
  mockContractRecords,
  mockDocuments,
  mockEvidenceRecords,
  mockExpenses,
  mockFloors,
  mockHomeProfile,
  mockJournal,
  mockMaterials,
  mockProjectCharter,
  mockRooms,
  mockStages,
  mockTasks,
} from "./mock-data";

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface Store extends AppState {
  completeOnboarding: (input: {
    type: ProjectType;
    name: string;
    budget: number;
    startDate?: string;
    userRole?: UserRole;
  }) => void;
  loadDemo: () => void;
  resetDemo: () => void;
  /** Nạp toàn bộ state lấy từ cloud (đồng bộ qua tài khoản Google), ghi đè dữ liệu trên máy hiện tại. */
  loadRemoteState: (state: AppState) => void;
  setHomeLocation: (location: HomeLocation) => void;
  /** Sau khi cloud-sync tải ảnh base64 lên Supabase Storage thành công, thay
   * field tương ứng bằng link thật — để local không giữ mãi bản base64 nặng
   * (xem lib/photo-storage.ts). */
  applyUploadedPhotoUrl: (
    table:
      | "journal_entries"
      | "evidence_records"
      | "materials"
      | "contract_attachments"
      | "wbs_task_checklists",
    id: string,
    url: string
  ) => void;

  addExpense: (e: Omit<Expense, "id">) => void;
  updateExpense: (id: string, e: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  toggleChecklistItem: (stageId: string, itemId: string) => void;
  addChecklistItem: (stageId: string, title: string) => void;
  setStageStatus: (stageId: string, status: Stage["status"]) => void;
  setStageNote: (stageId: string, note: string) => void;
  setStageDates: (stageId: string, startDate: string | undefined, endDate: string | undefined) => void;
  confirmStagePayment: (stageId: string, amount: number) => void;
  toggleAskedQuestion: (stageId: string, questionId: string) => void;

  addJournalEntry: (e: Omit<JournalEntry, "id">) => void;
  updateJournalEntry: (id: string, patch: Partial<Omit<JournalEntry, "id">>) => void;
  deleteJournalEntry: (id: string) => void;
  setIssueStatus: (id: string, status: IssueStatus, note?: string) => void;
  addJournalComment: (journalId: string, authorName: string, text: string, authorId?: string) => void;
  deleteJournalComment: (journalId: string, commentIndex: number) => void;

  addDocument: (d: Omit<DocumentRecord, "id">) => void;
  renameDocument: (id: string, name: string) => void;
  deleteDocument: (id: string) => void;

  addMaterial: (m: Omit<Material, "id">) => void;
  updateMaterial: (id: string, m: Partial<Material>) => void;
  deleteMaterial: (id: string) => void;

  addTask: (t: Omit<Task, "id" | "done">) => void;
  toggleTask: (id: string) => void;

  addContact: (c: Omit<Contact, "id" | "reviews">) => void;
  updateContact: (id: string, c: Partial<Omit<Contact, "id" | "reviews">>) => void;
  deleteContact: (id: string) => void;
  addContactReview: (contactId: string, review: Omit<ContactReview, "id">) => void;
  deleteContactReview: (contactId: string, reviewId: string) => void;

  addBankAccount: (a: Omit<BankAccount, "id">) => void;
  updateBankAccount: (id: string, a: Partial<Omit<BankAccount, "id">>) => void;
  deleteBankAccount: (id: string) => void;

  /** Trả về id hợp đồng vừa tạo — dùng để thêm đợt thanh toán ngay sau khi tạo */
  addContractRecord: (c: Omit<ContractRecord, "id" | "installments" | "attachments">) => string;
  updateContractRecord: (
    id: string,
    patch: Partial<Omit<ContractRecord, "id" | "installments">>
  ) => void;
  deleteContractRecord: (id: string) => void;
  addInstallment: (
    contractId: string,
    installment: { label: string; amount: number; dueDate?: string; stageId?: string }
  ) => void;
  updateInstallment: (
    contractId: string,
    installmentId: string,
    patch: Partial<
      Pick<ContractRecord["installments"][number], "label" | "amount" | "dueDate" | "stageId">
    >
  ) => void;
  deleteInstallment: (contractId: string, installmentId: string) => void;
  /** Đánh dấu đã/chưa trả — tự tạo/xóa khoản chi (Expense) tương ứng */
  toggleInstallmentPaid: (contractId: string, installmentId: string) => void;
  /**
   * Trả về ok=false nếu lưu thất bại (vd hết dung lượng localStorage) — khi
   * đó tự khôi phục lại state cũ, không để tài liệu "có vẻ đã thêm" trong
   * phiên hiện tại nhưng biến mất khi tải lại trang.
   */
  addContractAttachment: (
    contractId: string,
    attachment: Omit<ContractRecord["attachments"][number], "id">
  ) => { ok: boolean; id: string };
  deleteContractAttachment: (contractId: string, attachmentId: string) => void;

  addRoom: (name: string) => void;
  deleteRoom: (id: string) => void;
  addEvidenceRecord: (e: Omit<EvidenceRecord, "id">) => void;
  deleteEvidenceRecord: (id: string) => void;

  updateHomeProfile: (patch: Partial<Omit<HomeProfile, "id" | "createdAt">>) => void;
  ensureProjectCharter: () => void;
  updateCharterGoals: (patch: Partial<ProjectGoals>) => void;
  updateCharterScope: (patch: Partial<ProjectScope>) => void;
  regenerateJourneyPhases: (type: ProjectType) => void;
  updateJourneyPhase: (id: string, patch: Partial<JourneyPhase>) => void;
  setCurrentPhase: (id: string | null) => void;

  addFloor: (name: string, areaM2?: number) => void;
  updateFloor: (id: string, patch: Partial<Pick<Floor, "name" | "areaM2">>) => void;
  deleteFloor: (id: string) => void;
  /** true nếu đã áp dụng đúng số lượng; false nếu bị chặn do còn phòng có ảnh/nhật ký gắn vào */
  setFloorRoomKindCount: (floorId: string, kind: RoomKind, count: number) => boolean;
  addOtherRoom: (floorId: string | undefined, name: string) => void;
  /**
   * Tự tạo danh sách tầng từ số tầng nổi/hầm (vd đọc từ giấy phép xây dựng).
   * Chỉ áp dụng khi CHƯA có tầng nào — không ghi đè danh sách tầng đã có để
   * tránh mất dữ liệu người dùng đã nhập/chỉnh. Trả về true nếu đã tạo.
   */
  generateFloorsFromCounts: (
    aboveGroundFloors: number | undefined,
    basementFloors: number | undefined,
    totalAreaM2: number | undefined,
    roofFloors?: number | undefined
  ) => boolean;
  updateRoomArea: (roomId: string, areaM2: number | undefined) => void;

  /**
   * Sinh/cập nhật kế hoạch thi công WBS từ master template. Idempotent: gọi
   * lại nhiều lần KHÔNG tạo trùng task, KHÔNG đụng vào task đã có (trạng
   * thái/tiến độ/ghi chú người dùng đã nhập), KHÔNG hồi sinh task đã xoá.
   */
  generateWbsPlan: (input: {
    templateVersionId: string;
    buildingType: string;
    selectedPhases: string[];
    flags: string[];
    pendingFlags: string[];
    foundationType?: string;
    roofTypes: string[];
    floors: WbsGenerationFloorInput[];
    zones: WbsGenerationZoneInput[];
    bundle: WbsTemplateBundle;
  }) => { createdCount: number; warnings: string[] };
  updateWbsTask: (
    id: string,
    patch: Partial<
      Pick<
        WbsTask,
        | "status"
        | "progress"
        | "plannedStart"
        | "plannedEnd"
        | "actualStart"
        | "actualEnd"
        | "notes"
        | "name"
        | "unit"
        | "quantity"
        | "ownerContactId"
      >
    >
  ) => void;
  updateWbsTaskChecklistItem: (
    id: string,
    patch: Partial<
      Pick<WbsTaskChecklistItem, "status" | "naReason" | "reviewer" | "reviewedAt" | "evidencePhotoUrl">
    >
  ) => void;
  addCustomWbsTask: (t: {
    name: string;
    phaseCode: string;
    workPackageCode?: string;
    locationId?: string;
    unit?: string;
    notes?: string;
  }) => void;
  /** Xoá task. Nếu task do generator sinh ra, ghi thêm "bia mộ" để lần sinh sau không hồi sinh lại. */
  deleteWbsTask: (id: string) => void;
  /**
   * Gắn 1 lựa chọn từ catalog giá vật liệu (xem wbs-material-adapter.ts) vào
   * task — LƯU SNAPSHOT giá tại thời điểm chọn (không tham chiếu sống), nên
   * catalog đổi giá sau này KHÔNG làm thay đổi dự toán đã chốt.
   */
  addWbsTaskMaterial: (
    taskId: string,
    option: {
      categoryKey: string;
      sourceNamespace: string;
      sourceProductId: string;
      sourcePriceId: string;
      nameSnapshot: string;
      unit: string;
      priceExVatVnd: number;
      region?: string;
      effectiveDate?: string;
      sourceStatus?: string;
    },
    quantity?: number
  ) => void;
  removeWbsTaskMaterial: (id: string) => void;
}

const emptyState: AppState = {
  onboardingDone: false,
  homeProfile: null,
  expenses: [],
  stages: [],
  journal: [],
  documents: [],
  materials: [],
  tasks: [],
  contacts: [],
  contractRecords: [],
  rooms: [],
  floors: [],
  evidenceRecords: [],
  projectCharter: null,
  bankAccounts: [],
  wbsProject: null,
  wbsLocations: [],
  wbsTasks: [],
  wbsTaskDependencies: [],
  wbsTaskChecklists: [],
  wbsTaskMaterials: [],
  wbsTaskExclusions: [],
};

/** Danh sách field thuộc AppState (không gồm các action) — dùng để tách phần dữ liệu cần đồng bộ lên cloud. */
export const APP_STATE_KEYS = Object.keys(emptyState) as (keyof AppState)[];

export function getAppStateSnapshot(state: Store): AppState {
  const snapshot: Record<string, unknown> = {};
  for (const key of APP_STATE_KEYS) {
    snapshot[key] = state[key];
  }
  return snapshot as unknown as AppState;
}

export const useAppStore = create<Store>()(
  persist(
    (set, get) => ({
      ...emptyState,

      completeOnboarding: ({ type, name, budget, startDate, userRole }) => {
        const profile: HomeProfile = {
          id: uid("home"),
          name,
          type,
          budget,
          startDate,
          createdAt: new Date().toISOString().slice(0, 10),
          userRole,
        };
        set({
          onboardingDone: true,
          homeProfile: profile,
          expenses: [],
          // QUAN TRỌNG: mockStages dùng id CỐ ĐỊNH (s1, s1c1...) — chỉ hợp lệ
          // cho demo (loadDemo) dùng độc lập 1 bộ dữ liệu. Nếu copy nguyên id
          // đó cho ngôi nhà THẬT, bảng stages/checklist_items dùng chung
          // trên Supabase (id text primary key, không phân biệt theo nhà)
          // sẽ bị TRÙNG KHÓA ngay khi có ngôi nhà thứ 2 (của bất kỳ ai) từng
          // tạo xong onboarding — upsert sẽ cố UPDATE dòng của người khác và
          // bị RLS chặn (lỗi 42501 "new row violates row-level security
          // policy"). Phải sinh id MỚI, ngẫu nhiên cho từng ngôi nhà.
          stages: mockStages.map((s) => ({
            ...s,
            id: uid("stage"),
            status: s.order === 1 ? "doing" : "todo",
            checklist: s.checklist.map((c) => ({ ...c, id: uid("item"), done: false })),
            paymentConfirmed: false,
          })),
          journal: [],
          documents: [],
          materials: [],
          tasks: [],
          contacts: [],
          contractRecords: [],
          // KHÔNG reset rooms/floors về [] — wizard onboarding (bước "Số tầng"
          // và "Bố trí phòng") đã gọi generateFloorsFromCounts() TRƯỚC KHI
          // goFinish() gọi tới đây, nên state hiện tại đã chứa đúng dữ liệu
          // tầng/phòng người dùng vừa khai báo. Reset về rỗng ở đây sẽ xóa
          // sạch ngay dữ liệu vừa nhập (bug: "Quy mô công trình" hiện "Chưa
          // bổ sung" dù đã chọn số tầng/phòng lúc onboarding).
          rooms: get().rooms,
          floors: get().floors,
          evidenceRecords: [],
          projectCharter: buildDefaultCharter(type),
          bankAccounts: [],
          wbsProject: null,
          wbsLocations: [],
          wbsTasks: [],
          wbsTaskDependencies: [],
          wbsTaskChecklists: [],
          wbsTaskMaterials: [],
          wbsTaskExclusions: [],
        });
      },

      loadDemo: () => {
        set({
          onboardingDone: true,
          homeProfile: mockHomeProfile,
          expenses: mockExpenses,
          stages: mockStages,
          journal: mockJournal,
          documents: mockDocuments,
          materials: mockMaterials,
          tasks: mockTasks,
          contacts: mockContacts,
          contractRecords: mockContractRecords,
          rooms: mockRooms,
          floors: mockFloors,
          evidenceRecords: mockEvidenceRecords,
          projectCharter: mockProjectCharter,
          bankAccounts: mockBankAccounts,
          wbsProject: null,
          wbsLocations: [],
          wbsTasks: [],
          wbsTaskDependencies: [],
          wbsTaskChecklists: [],
          wbsTaskMaterials: [],
          wbsTaskExclusions: [],
        });
      },

      resetDemo: () => {
        set({ ...emptyState });
      },

      loadRemoteState: (state) => {
        set({ ...state });
      },

      setHomeLocation: (location) => {
        const profile = get().homeProfile;
        if (!profile) return;
        set({ homeProfile: { ...profile, location } });
      },

      applyUploadedPhotoUrl: (table, id, url) => {
        switch (table) {
          case "journal_entries":
            set({
              journal: get().journal.map((j) => (j.id === id ? { ...j, photoUrl: url } : j)),
            });
            break;
          case "evidence_records":
            set({
              evidenceRecords: get().evidenceRecords.map((e) =>
                e.id === id ? { ...e, photoUrl: url } : e
              ),
            });
            break;
          case "materials":
            set({
              materials: get().materials.map((m) => (m.id === id ? { ...m, photoUrl: url } : m)),
            });
            break;
          case "contract_attachments":
            set({
              contractRecords: get().contractRecords.map((c) => ({
                ...c,
                attachments: c.attachments.map((a) => (a.id === id ? { ...a, dataUrl: url } : a)),
              })),
            });
            break;
          case "wbs_task_checklists":
            set({
              wbsTaskChecklists: get().wbsTaskChecklists.map((c) =>
                c.id === id ? { ...c, evidencePhotoUrl: url } : c
              ),
            });
            break;
        }
      },

      addExpense: (e) =>
        set({ expenses: [{ ...e, id: uid("e") }, ...get().expenses] }),
      updateExpense: (id, patch) =>
        set({
          expenses: get().expenses.map((e) =>
            e.id === id ? { ...e, ...patch } : e
          ),
        }),
      deleteExpense: (id) =>
        set({ expenses: get().expenses.filter((e) => e.id !== id) }),

      toggleChecklistItem: (stageId, itemId) =>
        set({
          stages: get().stages.map((s) => {
            if (s.id !== stageId) return s;
            const checklist: ChecklistItem[] = s.checklist.map((c) =>
              c.id === itemId ? { ...c, done: !c.done } : c
            );
            return { ...s, checklist };
          }),
        }),

      addChecklistItem: (stageId, title) =>
        set({
          stages: get().stages.map((s) =>
            s.id === stageId
              ? {
                  ...s,
                  checklist: [
                    ...s.checklist,
                    { id: uid("ci"), title, done: false, isCustom: true },
                  ],
                }
              : s
          ),
        }),

      setStageStatus: (stageId, status) =>
        set({
          stages: get().stages.map((s) =>
            s.id === stageId ? { ...s, status } : s
          ),
        }),

      setStageNote: (stageId, note) =>
        set({
          stages: get().stages.map((s) =>
            s.id === stageId ? { ...s, note } : s
          ),
        }),

      setStageDates: (stageId, startDate, endDate) =>
        set({
          stages: get().stages.map((s) =>
            s.id === stageId ? { ...s, startDate, endDate } : s
          ),
        }),

      confirmStagePayment: (stageId, amount) => {
        const stage = get().stages.find((s) => s.id === stageId);
        if (!stage) return;
        set({
          stages: get().stages.map((s) =>
            s.id === stageId ? { ...s, paymentConfirmed: true } : s
          ),
          expenses: [
            {
              id: uid("e"),
              amount,
              description: `Thanh toán đợt – ${stage.name}`,
              category: expenseCategoryForStageOrder(stage.order),
              date: new Date().toISOString().slice(0, 10),
            },
            ...get().expenses,
          ],
        });
      },

      toggleAskedQuestion: (stageId, questionId) =>
        set({
          stages: get().stages.map((s) => {
            if (s.id !== stageId) return s;
            const current = s.askedQuestionIds ?? [];
            const askedQuestionIds = current.includes(questionId)
              ? current.filter((id) => id !== questionId)
              : [...current, questionId];
            return { ...s, askedQuestionIds };
          }),
        }),

      addJournalEntry: (e) =>
        set({ journal: [{ ...e, id: uid("j") }, ...get().journal] }),

      updateJournalEntry: (id, patch) =>
        set({
          journal: get().journal.map((j) => (j.id === id ? { ...j, ...patch } : j)),
        }),

      deleteJournalEntry: (id) =>
        set({ journal: get().journal.filter((j) => j.id !== id) }),

      addJournalComment: (journalId, authorName, text, authorId) =>
        set({
          journal: get().journal.map((j) =>
            j.id === journalId
              ? {
                  ...j,
                  comments: [
                    ...(j.comments ?? []),
                    { date: new Date().toISOString(), authorName, authorId, text },
                  ],
                }
              : j
          ),
        }),

      deleteJournalComment: (journalId, commentIndex) =>
        set({
          journal: get().journal.map((j) =>
            j.id === journalId
              ? { ...j, comments: (j.comments ?? []).filter((_, i) => i !== commentIndex) }
              : j
          ),
        }),

      setIssueStatus: (id, status, note) =>
        set({
          journal: get().journal.map((j) =>
            j.id === id
              ? {
                  ...j,
                  issueStatus: status,
                  issueHistory: [
                    ...(j.issueHistory ?? []),
                    {
                      date: new Date().toISOString().slice(0, 10),
                      status,
                      note,
                    },
                  ],
                }
              : j
          ),
        }),

      addDocument: (d) =>
        set({ documents: [{ ...d, id: uid("d") }, ...get().documents] }),
      renameDocument: (id, name) =>
        set({
          documents: get().documents.map((d) =>
            d.id === id ? { ...d, name } : d
          ),
        }),
      deleteDocument: (id) =>
        set({ documents: get().documents.filter((d) => d.id !== id) }),

      addMaterial: (m) =>
        set({ materials: [{ ...m, id: uid("m") }, ...get().materials] }),
      updateMaterial: (id, patch) =>
        set({
          materials: get().materials.map((m) =>
            m.id === id ? { ...m, ...patch } : m
          ),
        }),
      deleteMaterial: (id) =>
        set({ materials: get().materials.filter((m) => m.id !== id) }),

      addTask: (t) =>
        set({ tasks: [{ ...t, id: uid("t"), done: false }, ...get().tasks] }),
      toggleTask: (id) =>
        set({
          tasks: get().tasks.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t
          ),
        }),

      addContact: (c) =>
        set({ contacts: [{ ...c, id: uid("ct"), reviews: [] }, ...get().contacts] }),
      updateContact: (id, patch) =>
        set({
          contacts: get().contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }),
      deleteContact: (id) =>
        set({ contacts: get().contacts.filter((c) => c.id !== id) }),

      addContactReview: (contactId, review) =>
        set({
          contacts: get().contacts.map((c) =>
            c.id === contactId
              ? { ...c, reviews: [{ ...review, id: uid("rv") }, ...c.reviews] }
              : c
          ),
        }),
      deleteContactReview: (contactId, reviewId) =>
        set({
          contacts: get().contacts.map((c) =>
            c.id === contactId
              ? { ...c, reviews: c.reviews.filter((r) => r.id !== reviewId) }
              : c
          ),
        }),

      addBankAccount: (a) =>
        set({ bankAccounts: [{ ...a, id: uid("ba") }, ...get().bankAccounts] }),
      updateBankAccount: (id, patch) =>
        set({
          bankAccounts: get().bankAccounts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        }),
      deleteBankAccount: (id) =>
        set({
          bankAccounts: get().bankAccounts.filter((a) => a.id !== id),
          expenses: get().expenses.map((e) =>
            e.bankAccountId === id ? { ...e, bankAccountId: undefined } : e
          ),
        }),

      addContractRecord: (c) => {
        const id = uid("ct-r");
        set({
          contractRecords: [
            { ...c, id, installments: [], attachments: [] },
            ...get().contractRecords,
          ],
        });
        return id;
      },

      updateContractRecord: (id, patch) =>
        set({
          contractRecords: get().contractRecords.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        }),

      deleteContractRecord: (id) => {
        const contract = get().contractRecords.find((c) => c.id === id);
        const linkedExpenseIds = new Set(
          (contract?.installments ?? []).map((i) => i.expenseId).filter(Boolean)
        );
        set({
          contractRecords: get().contractRecords.filter((c) => c.id !== id),
          expenses: get().expenses.filter((e) => !linkedExpenseIds.has(e.id)),
        });
      },

      addInstallment: (contractId, installment) =>
        set({
          contractRecords: get().contractRecords.map((c) =>
            c.id === contractId
              ? {
                  ...c,
                  installments: [
                    ...c.installments,
                    { id: uid("inst"), paid: false, ...installment },
                  ],
                }
              : c
          ),
        }),

      updateInstallment: (contractId, installmentId, patch) =>
        set({
          contractRecords: get().contractRecords.map((c) =>
            c.id !== contractId
              ? c
              : {
                  ...c,
                  installments: c.installments.map((i) =>
                    i.id === installmentId ? { ...i, ...patch } : i
                  ),
                }
          ),
        }),

      deleteInstallment: (contractId, installmentId) => {
        const contract = get().contractRecords.find((c) => c.id === contractId);
        const installment = contract?.installments.find((i) => i.id === installmentId);
        set({
          contractRecords: get().contractRecords.map((c) =>
            c.id !== contractId
              ? c
              : { ...c, installments: c.installments.filter((i) => i.id !== installmentId) }
          ),
          expenses: installment?.expenseId
            ? get().expenses.filter((e) => e.id !== installment.expenseId)
            : get().expenses,
        });
      },

      toggleInstallmentPaid: (contractId, installmentId) => {
        const contract = get().contractRecords.find((c) => c.id === contractId);
        const installment = contract?.installments.find((i) => i.id === installmentId);
        if (!contract || !installment) return;

        if (!installment.paid) {
          const expenseId = uid("e");
          const today = new Date().toISOString().slice(0, 10);
          set({
            expenses: [
              {
                id: expenseId,
                amount: installment.amount,
                description: `${contract.title} – ${installment.label}`,
                category: "khac",
                date: today,
              },
              ...get().expenses,
            ],
            contractRecords: get().contractRecords.map((c) =>
              c.id !== contractId
                ? c
                : {
                    ...c,
                    installments: c.installments.map((i) =>
                      i.id === installmentId ? { ...i, paid: true, paidDate: today, expenseId } : i
                    ),
                  }
            ),
          });
        } else {
          set({
            expenses: installment.expenseId
              ? get().expenses.filter((e) => e.id !== installment.expenseId)
              : get().expenses,
            contractRecords: get().contractRecords.map((c) =>
              c.id !== contractId
                ? c
                : {
                    ...c,
                    installments: c.installments.map((i) =>
                      i.id === installmentId
                        ? { ...i, paid: false, paidDate: undefined, expenseId: undefined }
                        : i
                    ),
                  }
            ),
          });
        }
      },

      addContractAttachment: (contractId, attachment) => {
        const id = uid("att");
        const prevContractRecords = get().contractRecords;
        try {
          set({
            contractRecords: prevContractRecords.map((c) =>
              c.id !== contractId
                ? c
                : { ...c, attachments: [...c.attachments, { ...attachment, id }] }
            ),
          });
          return { ok: true, id };
        } catch {
          // Thường là QuotaExceededError (localStorage đầy) — khôi phục lại
          // state cũ để tránh lệch giữa bộ nhớ và dữ liệu đã lưu.
          set({ contractRecords: prevContractRecords });
          return { ok: false, id };
        }
      },

      deleteContractAttachment: (contractId, attachmentId) =>
        set({
          contractRecords: get().contractRecords.map((c) =>
            c.id !== contractId
              ? c
              : { ...c, attachments: c.attachments.filter((a) => a.id !== attachmentId) }
          ),
        }),

      addRoom: (name) =>
        set({ rooms: [...get().rooms, { id: uid("room"), name }] }),
      deleteRoom: (id) =>
        set({
          rooms: get().rooms.filter((r) => r.id !== id),
          evidenceRecords: get().evidenceRecords.filter((e) => e.roomId !== id),
        }),

      addFloor: (name, areaM2) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const floors = get().floors;
        set({
          floors: [...floors, { id: uid("floor"), order: floors.length + 1, name: trimmed, areaM2 }],
        });
      },

      updateFloor: (id, patch) =>
        set({ floors: get().floors.map((f) => (f.id === id ? { ...f, ...patch } : f)) }),

      deleteFloor: (id) =>
        set({
          floors: get().floors.filter((f) => f.id !== id),
          rooms: get().rooms.map((r) => (r.floorId === id ? { ...r, floorId: undefined } : r)),
        }),

      setFloorRoomKindCount: (floorId, kind, count) => {
        const target = Math.max(0, Math.min(50, Math.round(count)));
        const rooms = get().rooms;
        const current = roomsOfKindOnFloor(rooms, floorId, kind);
        let next = rooms;
        let blocked = false;

        const floor = get().floors.find((f) => f.id === floorId);
        const oldTotal = rooms.filter((r) => r.floorId === floorId).length;

        if (target > current.length) {
          const totalAfter = oldTotal + (target - current.length);
          const { rooms: rebalanced, newDefaultArea } = rebalanceFloorRoomAreas(
            rooms,
            floorId,
            floor?.areaM2,
            totalAfter
          );
          const additions = Array.from({ length: target - current.length }, () => ({
            id: uid("room"),
            name: "",
            floorId,
            kind,
            areaM2: newDefaultArea,
          }));
          next = [...rebalanced, ...additions];
        } else if (target < current.length) {
          const evidenceRecords = get().evidenceRecords;
          const journal = get().journal;
          let toRemove = current.length - target;
          const removableIds = new Set<string>();
          for (let i = current.length - 1; i >= 0 && toRemove > 0; i--) {
            const r = current[i];
            if (!isRoomReferenced(r.id, evidenceRecords, journal)) {
              removableIds.add(r.id);
              toRemove--;
            }
          }
          if (toRemove > 0) blocked = true;
          const afterRemoval = rooms.filter((r) => !removableIds.has(r.id));
          const totalAfter = oldTotal - removableIds.size;
          next = rebalanceFloorRoomAreas(afterRemoval, floorId, floor?.areaM2, totalAfter).rooms;
        } else {
          return true;
        }

        const remaining = next.filter((r) => r.floorId === floorId && r.kind === kind);
        const total = remaining.length;
        const renamed = next.map((r) => {
          const idx = remaining.findIndex((x) => x.id === r.id);
          return idx === -1 ? r : { ...r, name: roomNameForIndex(kind, idx, total) };
        });

        set({ rooms: renamed });
        return !blocked;
      },

      addOtherRoom: (floorId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const rooms = get().rooms;
        const floor = get().floors.find((f) => f.id === floorId);
        const totalAfter = rooms.filter((r) => r.floorId === floorId).length + 1;
        const { rooms: rebalanced, newDefaultArea } = rebalanceFloorRoomAreas(
          rooms,
          floorId,
          floor?.areaM2,
          totalAfter
        );
        set({
          rooms: [
            ...rebalanced,
            { id: uid("room"), name: trimmed, floorId, kind: "other", areaM2: newDefaultArea },
          ],
        });
      },

      generateFloorsFromCounts: (aboveGroundFloors, basementFloors, totalAreaM2, roofFloors) => {
        if (get().floors.length > 0) return false;
        const names = generatedFloorNames(aboveGroundFloors, basementFloors, roofFloors);
        if (names.length === 0) return false;
        const defaultArea = defaultSplitAreaM2(totalAreaM2, names.length);
        set({
          floors: names.map((name, i) => ({
            id: uid("floor"),
            order: i + 1,
            name,
            areaM2: defaultArea,
          })),
        });
        return true;
      },

      updateRoomArea: (roomId, areaM2) => {
        const rooms = get().rooms;
        const room = rooms.find((r) => r.id === roomId);
        if (!room) return;
        const floor = get().floors.find((f) => f.id === room.floorId);
        set({
          rooms: rebalanceAfterManualEdit(rooms, room.floorId, floor?.areaM2, roomId, areaM2),
        });
      },

      addEvidenceRecord: (e) =>
        set({
          evidenceRecords: [{ ...e, id: uid("ev") }, ...get().evidenceRecords],
        }),
      deleteEvidenceRecord: (id) =>
        set({ evidenceRecords: get().evidenceRecords.filter((e) => e.id !== id) }),

      updateHomeProfile: (patch) => {
        const profile = get().homeProfile;
        if (!profile) return;
        set({ homeProfile: { ...profile, ...patch } });
      },

      ensureProjectCharter: () => {
        if (get().projectCharter) return;
        const homeProfile = get().homeProfile;
        // KHÔNG tự tạo "Hồ sơ dự án" khi chưa có nhà nào — trước đây dùng
        // `homeProfile?.type ?? "new"` làm giá trị dự phòng, nên hàm này vẫn
        // tạo ra được projectCharter dù homeProfile đang null (vd người dùng
        // vào trang /profile/charter đúng lúc local chưa có nhà). Kết quả là
        // 1 bản ghi projectCharter "mồ côi", không gắn nhà nào — lần đồng bộ
        // sau cố đẩy nó lên Supabase thì vỡ khóa ngoại project_charter_home_id_fkey
        // vì bảng homes tương ứng không hề tồn tại.
        if (!homeProfile) return;
        set({ projectCharter: buildDefaultCharter(homeProfile.type) });
      },

      updateCharterGoals: (patch) => {
        const charter = get().projectCharter;
        if (!charter) return;
        set({ projectCharter: { ...charter, goals: { ...charter.goals, ...patch } } });
      },

      updateCharterScope: (patch) => {
        const charter = get().projectCharter;
        if (!charter) return;
        set({ projectCharter: { ...charter, scope: { ...charter.scope, ...patch } } });
      },

      regenerateJourneyPhases: (type) => {
        const charter = get().projectCharter;
        if (!charter) return;
        set({
          projectCharter: {
            ...charter,
            journeyPhases: buildJourneyPhases(type),
            currentPhaseId: null,
          },
        });
      },

      updateJourneyPhase: (id, patch) => {
        const charter = get().projectCharter;
        if (!charter) return;
        set({
          projectCharter: {
            ...charter,
            journeyPhases: charter.journeyPhases.map((p) =>
              p.id === id ? { ...p, ...patch } : p
            ),
          },
        });
      },

      setCurrentPhase: (id) => {
        const charter = get().projectCharter;
        if (!charter) return;
        set({ projectCharter: { ...charter, currentPhaseId: id } });
      },

      generateWbsPlan: (input) => {
        const state = get();
        const existingProject = state.wbsProject;
        const project: WbsProject =
          existingProject && existingProject.templateVersionId === input.templateVersionId
            ? {
                ...existingProject,
                buildingType: input.buildingType,
                selectedPhases: input.selectedPhases,
                flags: input.flags,
                pendingFlags: input.pendingFlags,
                foundationType: input.foundationType,
                roofTypes: input.roofTypes,
              }
            : {
                id: existingProject?.id ?? uid("wbsproj"),
                templateVersionId: input.templateVersionId,
                buildingType: input.buildingType,
                selectedPhases: input.selectedPhases,
                flags: input.flags,
                pendingFlags: input.pendingFlags,
                foundationType: input.foundationType,
                roofTypes: input.roofTypes,
                status: "active",
                createdAt: existingProject?.createdAt ?? new Date().toISOString().slice(0, 10),
              };

        const existingTasks = state.wbsTasks.filter((t) => t.projectId === project.id);
        const exclusions = state.wbsTaskExclusions.filter((e) => e.projectId === project.id);

        const result = generateWbsTasks(
          input.bundle,
          {
            buildingType: input.buildingType,
            selectedPhases: input.selectedPhases,
            flags: input.flags,
            pendingFlags: input.pendingFlags,
            floors: input.floors,
            zones: input.zones,
          },
          existingTasks.map((t) => ({
            templateCode: t.templateCode,
            sourceLocationKey: t.sourceLocationKey,
          })),
          exclusions.map((e) => ({
            templateCode: e.templateCode,
            sourceLocationKey: e.sourceLocationKey,
          }))
        );

        // Upsert vị trí (floor/zone/room) theo locationKey — không xoá vị trí
        // cũ dù không còn trong config hiện tại (task đã sinh ở vị trí đó vẫn
        // cần location_id hợp lệ để hiển thị).
        const existingLocations = state.wbsLocations.filter((l) => l.projectId === project.id);
        const locationByKey = new Map(existingLocations.map((l) => [l.locationKey, l]));
        const nextLocations: WbsLocation[] = [...existingLocations];
        for (const loc of result.locations) {
          if (locationByKey.has(loc.locationKey)) continue;
          const created: WbsLocation = {
            id: uid("wbsloc"),
            projectId: project.id,
            type: loc.kind,
            subType: loc.subType,
            key: loc.key,
            name: loc.name,
            locationKey: loc.locationKey,
          };
          nextLocations.push(created);
          locationByKey.set(loc.locationKey, created);
        }

        const newTasks: WbsTask[] = result.tasksToCreate.map((t) => ({
          id: uid("wbstask"),
          projectId: project.id,
          templateVersionId: input.templateVersionId,
          templateCode: t.templateCode,
          locationId: locationByKey.get(t.sourceLocationKey)?.id,
          sourceLocationKey: t.sourceLocationKey,
          phaseCode: t.phaseCode,
          workPackageCode: t.workPackageCode,
          name: t.name,
          unit: t.unit ?? undefined,
          progress: 0,
          status: "Chưa thực hiện",
          inspectionRequired: t.inspectionRequired,
          isCustom: false,
          createdAt: new Date().toISOString(),
          materialCategories: t.materialCategories,
        }));

        const newChecklists = newTasks.flatMap((task, idx) =>
          result.tasksToCreate[idx].checklist.map((c, sortOrder) => ({
            id: uid("wbscl"),
            taskId: task.id,
            nameVi: c.name_vi,
            required: c.required,
            status: "pending" as const,
            sortOrder,
          }))
        );

        // Nối phụ thuộc (dependency) từ master template — khớp theo
        // (template_code, source_location_key) trên TOÀN BỘ task sẽ tồn tại
        // sau bước này (task cũ + task mới), để lần generate sau vẫn nối
        // được phụ thuộc giữa 1 task cũ và 1 task mới mới sinh thêm.
        const allTasksAfter = [...existingTasks, ...newTasks];
        const dependencyResult = resolveWbsDependencies(
          input.bundle,
          allTasksAfter.map((t) => ({
            templateCode: t.templateCode,
            sourceLocationKey: t.sourceLocationKey,
          }))
        );
        const taskIdByTemplateKey = new Map(
          allTasksAfter
            .filter((t) => t.templateCode)
            .map((t) => [`${t.templateCode}::${t.sourceLocationKey}`, t.id])
        );
        const existingDependencyPairs = new Set(
          state.wbsTaskDependencies
            .filter((d) => d.projectId === project.id)
            .map((d) => `${d.predecessorTaskId}->${d.successorTaskId}`)
        );
        const newDependencies: WbsTaskDependency[] = [];
        for (const dep of dependencyResult.dependenciesToCreate) {
          const predecessorTaskId = taskIdByTemplateKey.get(
            `${dep.predecessorTemplateCode}::${dep.sourceLocationKey}`
          );
          const successorTaskId = taskIdByTemplateKey.get(
            `${dep.successorTemplateCode}::${dep.sourceLocationKey}`
          );
          if (!predecessorTaskId || !successorTaskId) continue;
          const pairKey = `${predecessorTaskId}->${successorTaskId}`;
          if (existingDependencyPairs.has(pairKey)) continue;
          existingDependencyPairs.add(pairKey);
          newDependencies.push({
            id: uid("wbsdep"),
            projectId: project.id,
            predecessorTaskId,
            successorTaskId,
            type: dep.type,
            lagDays: dep.lagDays ?? undefined,
          });
        }

        set({
          wbsProject: project,
          wbsLocations: nextLocations,
          wbsTasks: [...state.wbsTasks, ...newTasks],
          wbsTaskChecklists: [...state.wbsTaskChecklists, ...newChecklists],
          wbsTaskDependencies: [...state.wbsTaskDependencies, ...newDependencies],
        });

        return {
          createdCount: newTasks.length,
          warnings: [...result.warnings, ...dependencyResult.warnings],
        };
      },

      updateWbsTask: (id, patch) => {
        const task = get().wbsTasks.find((t) => t.id === id);
        if (!task) return;
        // Phòng vệ ở tầng store (ngoài việc UI đã ẩn/khoá nút): không cho
        // chuyển "Hoàn thành" khi còn hạng mục nghiệm thu bắt buộc chưa đạt
        // (REQUIREMENTS.md §9/§6-AC07) — bỏ qua riêng field status trong patch,
        // các field khác (progress, notes, dates...) vẫn áp dụng bình thường.
        if (patch.status === "Hoàn thành") {
          const checklist = get().wbsTaskChecklists.filter((c) => c.taskId === id);
          const gate = canCompleteWbsTask(task.inspectionRequired, checklist);
          if (!gate.allowed) {
            const { status: _status, ...rest } = patch;
            void _status;
            set({ wbsTasks: get().wbsTasks.map((t) => (t.id === id ? { ...t, ...rest } : t)) });
            return;
          }
        }
        set({
          wbsTasks: get().wbsTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        });
      },

      updateWbsTaskChecklistItem: (id, patch) => {
        set({
          wbsTaskChecklists: get().wbsTaskChecklists.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        });
      },

      addCustomWbsTask: (t) => {
        const project = get().wbsProject;
        if (!project) return;
        const location = t.locationId
          ? get().wbsLocations.find((l) => l.id === t.locationId)
          : undefined;
        const task: WbsTask = {
          id: uid("wbstask"),
          projectId: project.id,
          locationId: t.locationId,
          sourceLocationKey: location?.locationKey ?? "project",
          phaseCode: t.phaseCode,
          workPackageCode: t.workPackageCode,
          name: t.name,
          unit: t.unit,
          notes: t.notes,
          progress: 0,
          status: "Chưa thực hiện",
          inspectionRequired: false,
          isCustom: true,
          createdAt: new Date().toISOString(),
          materialCategories: [],
        };
        set({ wbsTasks: [task, ...get().wbsTasks] });
      },

      deleteWbsTask: (id) => {
        const task = get().wbsTasks.find((t) => t.id === id);
        if (!task) return;
        set({ wbsTasks: get().wbsTasks.filter((t) => t.id !== id) });
        if (!task.isCustom && task.templateCode) {
          const exclusion: WbsTaskExclusion = {
            id: uid("wbsexcl"),
            projectId: task.projectId,
            templateCode: task.templateCode,
            sourceLocationKey: task.sourceLocationKey,
            createdAt: new Date().toISOString(),
          };
          set({ wbsTaskExclusions: [...get().wbsTaskExclusions, exclusion] });
        }
      },

      addWbsTaskMaterial: (taskId, option, quantity) => {
        const task = get().wbsTasks.find((t) => t.id === taskId);
        if (!task) return;
        const material: WbsTaskMaterial = {
          id: uid("wbsmat"),
          taskId,
          categoryKey: option.categoryKey,
          sourceNamespace: option.sourceNamespace,
          sourceProductId: option.sourceProductId,
          sourcePriceId: option.sourcePriceId,
          nameSnapshot: option.nameSnapshot,
          unit: option.unit,
          priceSnapshot: option.priceExVatVnd,
          currency: "VND",
          region: option.region,
          effectiveDate: option.effectiveDate,
          sourceStatus: option.sourceStatus,
          quantity,
          createdAt: new Date().toISOString(),
        };
        set({ wbsTaskMaterials: [...get().wbsTaskMaterials, material] });
      },

      removeWbsTaskMaterial: (id) => {
        set({ wbsTaskMaterials: get().wbsTaskMaterials.filter((m) => m.id !== id) });
      },
    }),
    {
      name: "nha-minh-store",
      // localStorage giới hạn ~5-10MB/origin — ảnh (data URL) trong nhật ký/
      // bằng chứng rất dễ vượt mức này và ném QuotaExceededError làm MẤT
      // LUÔN thao tác đang làm (vd "Thêm nhật ký"). IndexedDB rộng rãi hơn
      // nhiều, dùng chung API storage của Zustand nên không đổi gì khác.
      storage: createJSONStorage(() => idbStorage),
      version: 6,
      migrate: (persisted, version) => {
        const p = persisted as Partial<AppState>;
        let stages = p.stages ?? [];
        let journal = p.journal ?? [];
        let contacts = p.contacts ?? [];
        let contractRecords = (p.contractRecords ?? []).map((c) => ({
          ...c,
          attachments: c.attachments ?? [],
        }));

        // v6: stages/checklist_items trước đây copy NGUYÊN id cố định từ
        // mockStages (s1, s1c1...) cho MỌI ngôi nhà — id text primary key
        // trên Supabase dùng chung 1 bảng cho tất cả tài khoản, nên ngôi nhà
        // THỨ HAI (của bất kỳ ai) tạo xong onboarding là bắt đầu trùng khóa,
        // upsert cố UPDATE dòng của người khác và bị RLS chặn (lỗi 42501).
        // Đổi sang id ngẫu nhiên cho dữ liệu cũ đang có, cập nhật lại mọi
        // nơi tham chiếu id đó (nhật ký, đánh giá thầu, đợt thanh toán).
        if (version < 6 && stages.some((s) => /^s\d+$/.test(s.id))) {
          const stageIdMap = new Map<string, string>();
          const itemIdMap = new Map<string, string>();
          stages = stages.map((s) => {
            const newStageId = uid("stage");
            stageIdMap.set(s.id, newStageId);
            return {
              ...s,
              id: newStageId,
              checklist: s.checklist.map((c) => {
                const newItemId = uid("item");
                itemIdMap.set(c.id, newItemId);
                return { ...c, id: newItemId };
              }),
            };
          });
          journal = journal.map((j) => ({
            ...j,
            stageId: j.stageId ? (stageIdMap.get(j.stageId) ?? j.stageId) : j.stageId,
            checklistItemId: j.checklistItemId
              ? (itemIdMap.get(j.checklistItemId) ?? j.checklistItemId)
              : j.checklistItemId,
          }));
          contacts = contacts.map((c) => ({
            ...c,
            reviews: (c.reviews ?? []).map((r) => ({
              ...r,
              stageId: r.stageId ? (stageIdMap.get(r.stageId) ?? r.stageId) : r.stageId,
            })),
          }));
          contractRecords = contractRecords.map((c) => ({
            ...c,
            installments: c.installments.map((i) => ({
              ...i,
              stageId: i.stageId ? (stageIdMap.get(i.stageId) ?? i.stageId) : i.stageId,
            })),
          }));
        }

        return {
          ...p,
          stages,
          journal,
          contacts,
          contractRecords,
          rooms: p.rooms ?? [],
          floors: p.floors ?? [],
          evidenceRecords: p.evidenceRecords ?? [],
          projectCharter: p.projectCharter ?? null,
          bankAccounts: p.bankAccounts ?? [],
        } as Store;
      },
    }
  )
);

/**
 * true khi dữ liệu đã lưu trước đó (localStorage) đã được Zustand khôi phục
 * xong vào store. QUAN TRỌNG: khác với "component đã mount" (useState+useEffect
 * rỗng) — việc khôi phục từ localStorage luôn chạy BẤT ĐỒNG BỘ (tránh lệch
 * giữa HTML render ở server và ở trình duyệt), nên có 1 khoảng ngắn ngay sau
 * khi mount mà store vẫn còn đang ở `emptyState` mặc định dù trên máy ĐÃ CÓ
 * dữ liệu thật. Any nơi quyết định "có onboardingDone chưa" để điều hướng
 * (vd trang gốc `/`, AppShell) PHẢI đợi hook này trả về true trước, nếu
 * không sẽ nhầm "chưa có dữ liệu" và đẩy người dùng vào lại Onboarding dù họ
 * đã có sẵn dữ liệu — đây chính là lỗi "bị kẹt ở màn hình chào" đã gặp.
 */
export function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());

  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ với trạng thái khôi phục của zustand/persist, không có cách nào khác an toàn với SSR
      setHydrated(true);
      return;
    }
    return useAppStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}
