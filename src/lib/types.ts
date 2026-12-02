export type ProjectType = "new" | "renovate" | "interior";

/**
 * Vai trò người dùng tự chọn ở bước đầu onboarding ("Bạn là ai?"). Hiện chỉ
 * LƯU LẠI để dùng cho các tính năng dành riêng cho thầu/showroom/KTS sau
 * này — chưa làm thay đổi luồng tạo nhà (mọi vai trò đều đi tiếp wizard
 * tạo nhà như nhau).
 */
export type UserRole = "homeowner" | "contractor" | "showroom" | "architect" | "other";

export interface HomeLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface HomeProfile {
  id: string;
  name: string;
  type: ProjectType;
  budget: number;
  startDate?: string; // ISO date
  createdAt: string; // ISO date
  location?: HomeLocation;
  /** Chủ nhà hoặc người đại diện làm việc với thầu */
  representative?: string;
  /** Ngày hoàn thành mong muốn (ISO date) — mốc mong đợi, không phải cam kết của thầu */
  targetEndDate?: string;
  /** Khoản dự phòng, NẰM TRONG tổng `budget` (không cộng thêm) */
  contingency?: number;
  userRole?: UserRole;
  /** Ước tính ngân sách tự nhập cho từng nhóm Chi phí — CỘNG DỒN với giá trị
   * các hợp đồng đã gắn nhóm đó (xem ContractRecord.category), không thay thế. */
  categoryEstimates?: Partial<Record<ExpenseCategory, number>>;
}

export type ExpenseCategory =
  | "mong"
  | "tho"
  | "dien_nuoc"
  | "hoan_thien"
  | "noi_that"
  | "khac";

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  date: string; // ISO date
  note?: string;
  attachmentName?: string;
  /** Tài khoản ngân hàng đã chi trả — không bắt buộc */
  bankAccountId?: string;
  /** id giao dịch SePay đã dùng để tạo khoản chi này — tránh nhập trùng khi đồng bộ lại */
  sepayTransactionId?: string;
  /** Chi phí phát sinh ngoài dự toán ban đầu — dùng để tổng hợp riêng trên dashboard Chi phí */
  isChangeOrder?: boolean;
  /** Giai đoạn thi công gắn với khoản chi này, nếu có */
  stageId?: string;
  /** Việc cụ thể trong checklist của giai đoạn (stageId) mà khoản chi này phục vụ */
  checklistItemId?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder?: string;
  note?: string;
}

export type StageStatus = "todo" | "doing" | "done";

export interface ChecklistItem {
  id: string;
  title: string;
  done: boolean;
  isCustom?: boolean;
}

export interface Stage {
  id: string;
  order: number;
  name: string;
  description: string;
  status: StageStatus;
  startDate?: string;
  endDate?: string;
  note?: string;
  checklist: ChecklistItem[];
  /** Người dùng đã xác nhận thanh toán đợt gắn với giai đoạn này */
  paymentConfirmed?: boolean;
  /** id của các câu hỏi gợi ý (xem lib/stage-questions.ts) đã hỏi thầu */
  askedQuestionIds?: string[];
}

export type JournalEntryType = "update" | "note" | "issue" | "decision";
export type IssueStatus = "new" | "in_progress" | "resolved";

export interface JournalEntry {
  id: string;
  date: string; // ISO date
  caption: string;
  type: JournalEntryType;
  photoSeed?: string; // used to render a deterministic placeholder photo
  photoUrl?: string; // data URL of a user-picked photo, takes priority over photoSeed
  stageId?: string;
  /** Việc cụ thể trong checklist của giai đoạn (stageId) mà nhật ký này ghi nhận tiến độ */
  checklistItemId?: string;
  area?: string;
  /** Phòng gắn với ghi chú này, nếu chọn từ danh sách phòng trong Quy mô công trình */
  roomId?: string;
  isIssue?: boolean;
  issueStatus?: IssueStatus;
  issueHistory?: { date: string; status: IssueStatus; note?: string }[];
  comments?: JournalComment[];
  pins?: PhotoPin[];
  shapes?: PhotoShape[];
}

export interface JournalComment {
  date: string; // ISO datetime
  authorName: string;
  /** uid (Supabase auth) của người viết — dùng để chỉ cho chính người đó xóa bình luận của mình. */
  authorId?: string;
  text: string;
}

export type DocumentCategory =
  | "ban_ve"
  | "hop_dong"
  | "bao_gia"
  | "bien_ban"
  | "bao_hanh"
  | "khac";

export interface DocumentRecord {
  id: string;
  name: string;
  category: DocumentCategory;
  addedDate: string; // ISO date
}

export type MaterialStatus = "considering" | "confirmed";

export interface Material {
  id: string;
  name: string;
  code: string;
  supplier?: string;
  price?: number;
  status: MaterialStatus;
  photoSeed?: string;
  photoUrl?: string;
}

export interface Task {
  id: string;
  title: string;
  dueLabel?: string;
  done: boolean;
}

export interface ContactReview {
  id: string;
  date: string; // ISO date
  stageId?: string;
  rating: number; // 1-5
  note?: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string; // vd: "Thầu chính", "Thợ điện nước", "Cung cấp gạch"
  phone?: string;
  reviews: ContactReview[];
  /** Thông tin tài khoản ngân hàng để chuyển khoản thanh toán — không bắt buộc */
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
}

export type ContractStatus = "draft" | "signed" | "completed";

export interface ContractInstallment {
  id: string;
  label: string; // vd: "Đợt 1: Đặt cọc"
  amount: number;
  paid: boolean;
  paidDate?: string;
  /** Khoản chi (Expense) được tạo khi đánh dấu đã trả — để gỡ lại khi bỏ đánh dấu */
  expenseId?: string;
  /** Ngày dự kiến thanh toán — dùng để dự báo chi phí theo tuần/tháng */
  dueDate?: string;
  /** Giai đoạn thi công liên quan — dùng để dự báo chi phí theo giai đoạn */
  stageId?: string;
}

/** "input": tài liệu đính kèm (hợp đồng gốc, phụ lục...), "output": tài liệu đầu ra (biên bản nghiệm thu, hóa đơn...) */
export type ContractAttachmentKind = "input" | "output";

export interface ContractAttachment {
  id: string;
  name: string;
  mimeType: string;
  /** Nội dung file dạng data URL base64 — lưu trực tiếp trên thiết bị, không qua máy chủ */
  dataUrl: string;
  kind: ContractAttachmentKind;
  addedDate: string;
}

export interface ContractRecord {
  id: string;
  contractNumber: string;
  title: string;
  /** Liên kết tới Contact (nhà thầu/NCC) — không bắt buộc */
  contactId?: string;
  /** Giá trị hợp đồng, CHƯA gồm VAT */
  value: number;
  vatPercent: number;
  signedDate?: string;
  completionDate?: string;
  status: ContractStatus;
  installments: ContractInstallment[];
  attachments: ContractAttachment[];
  note?: string;
  /** Gắn hợp đồng vào 1 nhóm chi phí — giá trị hợp đồng (gồm VAT) sẽ cộng vào
   * "Ước tính" của nhóm đó trên dashboard Chi phí. Không bắt buộc. */
  category?: ExpenseCategory;
}

/** Các mốc "sắp bị che kín" cần lưu bằng chứng trước khi thi công tiếp */
export type CheckpointType =
  | "before_concrete"
  | "before_plaster"
  | "before_ceiling"
  | "before_tiling";

export interface PhotoPin {
  id: string;
  x: number; // % từ trái, 0-100
  y: number; // % từ trên, 0-100
  label: string;
  note?: string; // vd kích thước, khoảng cách tới mốc cố định
}

export type PhotoShapeType = "region" | "freehand" | "highlight";

export interface PhotoShape {
  id: string;
  type: PhotoShapeType;
  /** Toạ độ % (0-100) của container, cùng hệ với PhotoPin.
   *  "region": đúng 2 điểm (góc kéo đầu/cuối) — vẽ khung chữ nhật bo góc.
   *  "freehand"/"highlight": toàn bộ đường kéo tay, lấy mẫu điểm khi vẽ. */
  points: { x: number; y: number }[];
  label: string;
  note?: string;
}

/** Loại phòng — dùng để đếm số lượng theo tầng trong Quy mô công trình */
export type RoomKind =
  | "living"
  | "bedroom"
  | "bathroom"
  | "kitchen"
  | "altar"
  | "balcony"
  | "other";

export interface Floor {
  id: string;
  order: number;
  name: string;
  areaM2?: number;
}

export interface Room {
  id: string;
  name: string;
  /** Tầng chứa phòng này — không có nghĩa là phòng chưa gắn tầng (dữ liệu cũ) */
  floorId?: string;
  kind?: RoomKind;
  /** Diện tích riêng của phòng — gợi ý mặc định là diện tích tầng chia đều cho các phòng */
  areaM2?: number;
  /** true nếu người dùng đã tự gõ số — chặn không cho các lần chia lại diện
   * tích tự động (thêm/bớt phòng, sửa phòng khác) ghi đè lên giá trị này. */
  areaManual?: boolean;
}

export interface EvidenceRecord {
  id: string;
  roomId: string;
  checkpointType: CheckpointType;
  photoUrl?: string;
  photoSeed?: string; // dùng khi chưa có ảnh thật (demo)
  pins: PhotoPin[];
  shapes: PhotoShape[];
  date: string; // ISO date
  confirmedBy?: string;
}

/** Mục đích sử dụng ngôi nhà sau khi hoàn thành */
export type ProjectPurpose = "long_term" | "rent" | "business" | "mixed" | "other";

/** Ưu tiên khi xây nhà — người dùng chọn tối đa 3, có thứ tự */
export type CharterPriority =
  | "budget"
  | "schedule"
  | "durability"
  | "function"
  | "aesthetics"
  | "energy";

/** Các phần việc thuộc phạm vi thực hiện của dự án */
export type ScopeArea =
  | "design"
  | "legal"
  | "structure"
  | "mep"
  | "finishing"
  | "interior"
  | "landscape";

export interface CharterListItem {
  id: string;
  text: string;
}

export interface ProjectGoals {
  purpose?: ProjectPurpose;
  purposeOther?: string;
  expectedOccupants?: number;
  familyExpectations?: string;
  /** Tối đa 3, phần tử đầu là ưu tiên cao nhất */
  priorities: CharterPriority[];
  mustHaves: CharterListItem[];
  completionCriteria: CharterListItem[];
}

export interface ProjectScope {
  landAreaM2?: number;
  groundFloorAreaM2?: number;
  totalFloorAreaM2?: number;
  /** Số tầng nổi, bao gồm tầng trệt */
  aboveGroundFloors?: number;
  basementFloors?: number;
  bedrooms?: number;
  bathrooms?: number;
  style?: string;
  scopeIncluded: ScopeArea[];
  scopeExcludedNote?: string;
  /** Mô tả khu vực/diện tích thực hiện — dùng cho cải tạo/nội thất */
  renovationAreaNote?: string;
}

/**
 * Một mốc trong hành trình dự án (khác với `Stage` — mốc thi công chi tiết).
 * `linkedStageIds` chỉ để hiển thị tham chiếu tiến độ, không điều khiển dữ
 * liệu `Stage`.
 */
export interface JourneyPhase {
  id: string;
  /** Khóa ổn định của mẫu, dùng để nhận diện qua các lần đổi loại dự án */
  templateKey: string;
  order: number;
  name: string;
  description: string;
  applicable: boolean;
  startDate?: string;
  endDate?: string;
  outcome?: string;
  status: StageStatus;
  linkedStageIds?: string[];
}

export interface ProjectCharter {
  goals: ProjectGoals;
  scope: ProjectScope;
  journeyPhases: JourneyPhase[];
  currentPhaseId: string | null;
}

/**
 * WBS (Work Breakdown Structure) — kế hoạch thi công chi tiết, SONG SONG với
 * `Stage` (không thay thế). `Stage` là mốc tiến độ phẳng hiện có; WBS là cây
 * phase → work package → task sinh tự động từ `wbs_task_templates` (bảng
 * master, xem supabase/wbs_schema.sql + supabase/wbs_seed.sql), theo dự án
 * cụ thể của từng nhà. Một nhà có tối đa 1 `WbsProject`.
 */
export type WbsTaskStatus =
  | "Chưa thực hiện"
  | "Đang thực hiện"
  | "Đang bị chặn"
  | "Chờ nghiệm thu"
  | "Hoàn thành"
  | "Bỏ qua";

export interface WbsProject {
  id: string;
  templateVersionId: string;
  buildingType: string;
  selectedPhases: string[];
  flags: string[];
  /** "unknown"|"single"|"strip"|"raft"|"pile"|"other" — xem wbs-inference.ts FoundationType */
  foundationType?: string;
  /** "concrete"|"metal_sheet"|"tile" — xem wbs-inference.ts RoofType; rỗng = chưa xác định */
  roofTypes: string[];
  /** Các flag chưa xác nhận được (móng/mái chưa rõ) — task phụ thuộc flag này không bị
   * sinh NHƯNG cũng không bị loại âm thầm, xem wbs-engine.ts tasksPendingConfirmation. */
  pendingFlags: string[];
  status: string;
  createdAt: string; // ISO date
}

/** Vị trí thi công (block/tầng/phòng/khu vực) — tách khỏi WBS (what), đây là WHERE. */
export interface WbsLocation {
  id: string;
  projectId: string;
  parentId?: string;
  type: string;
  /** Loại cụ thể của zone/room (vd "bathroom", "roof") — dùng để khớp lại room_types/zone_types khi mở lại wizard. */
  subType?: string;
  key: string;
  name: string;
  /** Khóa ổn định dùng để sinh task idempotent, vd "floor:ground", "room:wc1@ground", "zone:roof", "project" */
  locationKey: string;
}

export interface WbsTaskChecklistItem {
  id: string;
  taskId: string;
  nameVi: string;
  required: boolean;
  status: "pending" | "pass" | "fail" | "not_applicable";
  naReason?: string;
  reviewer?: string;
  reviewedAt?: string;
  evidencePhotoUrl?: string;
  sortOrder: number;
}

export interface WbsTaskMaterial {
  id: string;
  taskId: string;
  categoryKey: string;
  sourceNamespace?: string;
  sourceProductId?: string;
  sourcePriceId?: string;
  nameSnapshot?: string;
  unit?: string;
  priceSnapshot?: number;
  currency: string;
  vatBasis?: string;
  region?: string;
  effectiveDate?: string;
  sourceStatus?: string;
  quantity?: number;
  createdAt: string;
}

/**
 * "Bia mộ" khi người dùng xoá 1 task do generator sinh ra (không phải task tự
 * tạo) — để lần `generateWbsPlan` sau KHÔNG hồi sinh lại task đó (AC04).
 */
export interface WbsTaskExclusion {
  id: string;
  projectId: string;
  templateCode: string;
  sourceLocationKey: string;
  createdAt: string;
}

export interface WbsTaskDependency {
  id: string;
  projectId: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: string;
  lagDays?: number;
}

export interface WbsTask {
  id: string;
  projectId: string;
  templateVersionId?: string;
  /** null = task tự tạo (custom), không bị generator đụng tới */
  templateCode?: string;
  locationId?: string;
  /** Khóa sinh task idempotent, luôn có kể cả scope "project" (giá trị "project") */
  sourceLocationKey: string;
  phaseCode: string;
  workPackageCode?: string;
  name: string;
  unit?: string;
  quantity?: number;
  plannedStart?: string;
  plannedEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  progress: number; // 0..100
  status: WbsTaskStatus;
  ownerContactId?: string;
  inspectionRequired: boolean;
  weight?: number;
  isCustom: boolean;
  notes?: string;
  createdAt: string;
  /** Sao chép từ wbs_task_templates.material_categories lúc sinh — gợi ý
   * nhóm vật liệu để liên kết (xem wbs-material-adapter.ts). Rỗng với task
   * tự tạo. */
  materialCategories: string[];
}

export interface AppState {
  onboardingDone: boolean;
  homeProfile: HomeProfile | null;
  expenses: Expense[];
  stages: Stage[];
  journal: JournalEntry[];
  documents: DocumentRecord[];
  materials: Material[];
  tasks: Task[];
  contacts: Contact[];
  contractRecords: ContractRecord[];
  rooms: Room[];
  floors: Floor[];
  evidenceRecords: EvidenceRecord[];
  projectCharter: ProjectCharter | null;
  bankAccounts: BankAccount[];
  wbsProject: WbsProject | null;
  wbsLocations: WbsLocation[];
  wbsTasks: WbsTask[];
  wbsTaskDependencies: WbsTaskDependency[];
  wbsTaskChecklists: WbsTaskChecklistItem[];
  wbsTaskMaterials: WbsTaskMaterial[];
  wbsTaskExclusions: WbsTaskExclusion[];
}
