import {
  BankAccount,
  Contact,
  ContractRecord,
  DocumentRecord,
  EvidenceRecord,
  Expense,
  Floor,
  HomeProfile,
  JournalEntry,
  JourneyPhase,
  Material,
  ProjectCharter,
  Room,
  Stage,
  Task,
} from "./types";

export const mockHomeProfile: HomeProfile = {
  id: "home-1",
  name: "Nhà của tôi",
  type: "new",
  budget: 1_500_000_000,
  startDate: "2026-07-01",
  createdAt: "2026-07-01",
  location: {
    lat: 10.8231,
    lng: 106.6297,
    address: "Quận Bình Thạnh, Thành phố Hồ Chí Minh",
  },
  representative: "Anh Minh",
  targetEndDate: "2026-12-20",
  contingency: 150_000_000,
};

export const mockBankAccounts: BankAccount[] = [
  { id: "ba1", bankName: "Vietcombank", accountNumber: "0071000123456", accountHolder: "Nguyễn Văn Minh" },
  { id: "ba2", bankName: "Techcombank", accountNumber: "19036842011888", accountHolder: "Nguyễn Văn Minh" },
];

export const mockExpenses: Expense[] = [
  { id: "e1", amount: 120_000_000, description: "Đổ bê tông móng", category: "mong", date: "2026-08-12", bankAccountId: "ba1" },
  { id: "e2", amount: 180_000_000, description: "Nhân công xây tô", category: "tho", date: "2026-09-05", bankAccountId: "ba1" },
  { id: "e3", amount: 95_000_000, description: "Cát, đá, xi măng", category: "tho", date: "2026-09-20", bankAccountId: "ba2" },
  { id: "e4", amount: 85_000_000, description: "Vật tư điện nước", category: "dien_nuoc", date: "2026-10-10" },
  { id: "e5", amount: 45_000_000, description: "Nhân công lắp đặt điện nước", category: "dien_nuoc", date: "2026-10-15" },
  { id: "e6", amount: 20_000_000, description: "Gạch lát phòng khách", category: "hoan_thien", date: "2026-11-12" },
  { id: "e7", amount: 35_000_000, description: "Sơn nước ngoại thất", category: "hoan_thien", date: "2026-11-14" },
  { id: "e8", amount: 18_000_000, description: "Chống thấm sân thượng", category: "hoan_thien", date: "2026-11-16" },
  { id: "e9", amount: 150_000_000, description: "Đặt cọc tủ bếp", category: "noi_that", date: "2026-11-05" },
  { id: "e10", amount: 60_000_000, description: "Đặt cọc sofa phòng khách", category: "noi_that", date: "2026-11-08" },
  { id: "e11", amount: 25_000_000, description: "Chi phí xin phép xây dựng", category: "khac", date: "2026-08-01" },
  { id: "e12", amount: 17_000_000, description: "Phát sinh vận chuyển vật liệu", category: "khac", date: "2026-10-22" },
  {
    id: "e-con1-1",
    amount: 48_600_000,
    description: "Hợp đồng thi công phần thô – Đợt 1: Đặt cọc & ký hợp đồng",
    category: "khac",
    date: "2026-07-01",
  },
  {
    id: "e-con1-2",
    amount: 97_200_000,
    description: "Hợp đồng thi công phần thô – Đợt 2: Hoàn thành phần móng",
    category: "khac",
    date: "2026-08-15",
  },
  {
    id: "e-con2-1",
    amount: 46_200_000,
    description: "Hợp đồng cung cấp gạch ốp lát – Thanh toán toàn bộ khi giao hàng",
    category: "khac",
    date: "2026-11-12",
  },
];

// Mẫu 3 giai đoạn chuẩn cho nhà ở riêng lẻ tại Việt Nam — đây là mẫu MẶC ĐỊNH
// cấp cho MỌI chủ nhà khi hoàn tất onboarding (xem completeOnboarding trong
// store.ts), không riêng dữ liệu demo. Vì vậy các mục việc được viết tổng
// quát (không gắn số tầng/ngày tháng cụ thể của một công trình) để phù hợp
// với nhà 1 tầng lẫn nhà nhiều tầng. Quy ước phân chia theo đúng thông lệ
// "nhận thô" / "nhận hoàn thiện" phổ biến khi ký hợp đồng thi công ở VN: xây
// tường thuộc Phần Thô (chưa tô), tô trát trở đi thuộc Hoàn Thiện.
export const mockStages: Stage[] = [
  {
    id: "s1",
    order: 1,
    name: "Phần Thô",
    description: "Thi công móng, kết cấu khung – sàn và xây tường bao che, chưa tô trát",
    status: "done",
    checklist: [
      { id: "s1c1", title: "Định vị tim trục, ép cọc/cừ (nếu cần), tập kết vật tư, lán trại", done: true },
      { id: "s1c2", title: "Đào đất, đổ bê tông lót móng", done: true },
      { id: "s1c3", title: "Thi công đài móng, giằng móng (cốp pha – cốt thép – bê tông)", done: true },
      { id: "s1c4", title: "Lắp đặt đường ống thoát nước ngầm, hố ga, bể tự hoại", done: true },
      { id: "s1c5", title: "Thi công cột, đà (dầm) từng tầng", done: true },
      { id: "s1c6", title: "Thi công sàn từng tầng (lặp lại theo số tầng thực tế)", done: true },
      { id: "s1c7", title: "Thi công cầu thang bê tông", done: true },
      { id: "s1c8", title: "Xây tường bao, tường ngăn các tầng", done: true },
      { id: "s1c9", title: "Thi công sàn mái / sân thượng, chống thấm sơ bộ", done: true },
      { id: "s1c10", title: "Nghiệm thu kết cấu phần thô trước khi chuyển giai đoạn", done: true },
    ],
    paymentConfirmed: true,
  },
  {
    id: "s2",
    order: 2,
    name: "Hoàn Thiện",
    description: "Tô trát, điện nước, ốp lát, sơn, lắp thiết bị và bàn giao nhà",
    status: "doing",
    checklist: [
      { id: "s2c1", title: "Tô trát tường trong, tường ngoài từng tầng", done: true },
      { id: "s2c2", title: "Thi công hệ thống điện âm tường, âm sàn", done: true },
      { id: "s2c3", title: "Thi công hệ thống cấp thoát nước, hộp kỹ thuật", done: true },
      { id: "s2c4", title: "Chống thấm hoàn thiện WC, sân thượng, ban công, sàn mái", done: true },
      { id: "s2c5", title: "Cán nền, tạo dốc thoát nước các tầng", done: true },
      { id: "s2c6", title: "Ốp lát gạch nền, gạch tường (WC, bếp, ...)", done: true },
      { id: "s2c7", title: "Bả matit, sơn lót, sơn phủ hoàn thiện", done: false },
      { id: "s2c8", title: "Thi công trần thạch cao / trần thả (nếu có)", done: false },
      { id: "s2c9", title: "Lắp cửa đi, cửa sổ", done: false },
      { id: "s2c10", title: "Lắp lan can, tay vịn, đá cầu thang, đá bậu cửa", done: false },
      { id: "s2c11", title: "Lắp thiết bị vệ sinh, công tắc – ổ cắm, đèn chiếu sáng", done: false },
      { id: "s2c12", title: "Hoàn thiện mặt tiền, sân trước – sân sau, ngoại thất", done: false },
      { id: "s2c13", title: "Vệ sinh công nghiệp, nghiệm thu tổng thể", done: false },
      { id: "s2c14", title: "Bàn giao nhà, hoàn công", done: false },
    ],
  },
  {
    id: "s3",
    order: 3,
    name: "Nội Thất",
    description: "Thiết kế, mua sắm và lắp đặt nội thất sau khi nhận bàn giao",
    status: "todo",
    checklist: [
      { id: "s3c1", title: "Đo đạc hiện trường, lên phương án/thiết kế nội thất", done: false },
      { id: "s3c2", title: "Chọn phong cách, vật liệu, màu sắc", done: false },
      { id: "s3c3", title: "Đặt làm tủ bếp, tủ quần áo, tủ kệ theo yêu cầu", done: false },
      { id: "s3c4", title: "Mua sắm thiết bị điện gia dụng (bếp, máy lạnh, máy giặt...)", done: false },
      { id: "s3c5", title: "Mua sắm bàn ghế, sofa, giường, nệm", done: false },
      { id: "s3c6", title: "Lắp đặt rèm cửa, đèn trang trí", done: false },
      { id: "s3c7", title: "Lắp đặt nội thất, kiểm tra vận hành thiết bị", done: false },
      { id: "s3c8", title: "Vệ sinh tổng thể, dọn vào ở", done: false },
    ],
  },
];

export const mockJournal: JournalEntry[] = [
  {
    id: "j1",
    date: "2026-08-20",
    caption: "Đổ bê tông móng hoàn tất",
    type: "update",
    stageId: "s1",
    area: "Toàn bộ mặt bằng",
    photoSeed: "mong",
  },
  {
    id: "j2",
    date: "2026-09-10",
    caption: "Lên tường phần thô tầng 1",
    type: "update",
    stageId: "s1",
    area: "Tầng 1",
    photoSeed: "tho1",
  },
  {
    id: "j3",
    date: "2026-09-25",
    caption: "Phát hiện nứt nhẹ ở tường tầng 1",
    type: "issue",
    stageId: "s1",
    area: "Tầng 1",
    isIssue: true,
    issueStatus: "resolved",
    photoSeed: "crack",
    issueHistory: [
      { date: "2026-09-25", status: "new", note: "Mới phát hiện khi đi kiểm tra" },
      { date: "2026-09-28", status: "in_progress", note: "Thầu đã xử lý trám vá" },
      { date: "2026-10-02", status: "resolved", note: "Đã xử lý xong, không còn vết nứt" },
    ],
  },
  {
    id: "j4",
    date: "2026-10-12",
    caption: "Hoàn tất đi dây điện âm tường",
    type: "update",
    stageId: "s2",
    area: "Toàn bộ nhà",
    photoSeed: "dien",
  },
  {
    id: "j5",
    date: "2026-11-05",
    caption: "Thấm nước tại khu vực sân thượng",
    type: "issue",
    stageId: "s2",
    area: "Sân thượng",
    isIssue: true,
    issueStatus: "in_progress",
    photoSeed: "leak",
    issueHistory: [
      { date: "2026-11-05", status: "new", note: "Phát hiện thấm sau mưa lớn" },
      { date: "2026-11-09", status: "in_progress", note: "Đội thợ đang chống thấm lại" },
    ],
  },
  {
    id: "j6",
    date: "2026-11-12",
    caption: "Lát gạch khu vực cầu thang",
    type: "update",
    stageId: "s2",
    area: "Cầu thang",
    photoSeed: "stairs",
  },
  {
    id: "j7",
    date: "2026-11-15",
    caption: "Quyết định chọn màu sơn ấm cho phòng ngủ",
    type: "decision",
    stageId: "s2",
    area: "Phòng ngủ",
    photoSeed: "paint",
  },
  {
    id: "j8",
    date: "2026-11-16",
    caption: "Cửa chính bị kẹt sau khi lắp",
    type: "issue",
    stageId: "s2",
    area: "Cửa chính",
    isIssue: true,
    issueStatus: "new",
    photoSeed: "door",
    issueHistory: [
      { date: "2026-11-16", status: "new", note: "Cửa khó mở, cần thầu kiểm tra lại bản lề" },
    ],
  },
];

export const mockDocuments: DocumentRecord[] = [
  { id: "d1", name: "Bản vẽ thiết kế kiến trúc.pdf", category: "ban_ve", addedDate: "2026-07-15" },
  { id: "d2", name: "Hợp đồng thi công phần thô.pdf", category: "hop_dong", addedDate: "2026-08-01" },
  { id: "d3", name: "Biên bản nghiệm thu phần móng.pdf", category: "bien_ban", addedDate: "2026-08-25" },
  { id: "d4", name: "Báo giá vật liệu hoàn thiện.pdf", category: "bao_gia", addedDate: "2026-11-02" },
  { id: "d5", name: "Phiếu bảo hành thiết bị vệ sinh.pdf", category: "bao_hanh", addedDate: "2026-11-10" },
];

export const mockMaterials: Material[] = [
  { id: "m1", name: "Gạch phòng khách", code: "Viglacera HM803", supplier: "Viglacera", price: 350_000, status: "confirmed", photoSeed: "tile1" },
  { id: "m2", name: "Cửa nhôm mặt tiền", code: "Xingfa hệ 55", supplier: "Xingfa", price: 2_800_000, status: "considering", photoSeed: "door1" },
  { id: "m3", name: "Sơn nước ngoại thất", code: "Dulux Weathershield", supplier: "Dulux", price: 1_450_000, status: "confirmed", photoSeed: "paint1" },
  { id: "m4", name: "Thiết bị vệ sinh", code: "TOTO CS320", supplier: "TOTO", price: 4_200_000, status: "confirmed", photoSeed: "sanitary1" },
  { id: "m5", name: "Tủ bếp", code: "An Cường Laminate", supplier: "Nội thất An Cường", price: 85_000_000, status: "considering", photoSeed: "kitchen1" },
  { id: "m6", name: "Gạch ốp bếp", code: "Taicera 30x60", supplier: "Taicera", price: 180_000, status: "considering", photoSeed: "tile2" },
  { id: "m7", name: "Đèn chiếu sáng", code: "Rạng Đông LED âm trần", supplier: "Rạng Đông", price: 220_000, status: "confirmed", photoSeed: "light1" },
];

export const mockTasks: Task[] = [
  { id: "t1", title: "Xác nhận mẫu gạch phòng khách", dueLabel: "Hôm nay", done: false },
  { id: "t2", title: "Kiểm tra chống thấm WC", dueLabel: "Ngày mai", done: false },
  { id: "t3", title: "Thanh toán đợt tiếp theo cho thầu", dueLabel: "20/11/2026", done: false },
  { id: "t4", title: "Chọn màu sơn phòng ngủ", dueLabel: "25/11/2026", done: false },
];

export const mockContacts: Contact[] = [
  {
    id: "ct1",
    name: "Anh Tuấn",
    role: "Thầu chính",
    phone: "0901 234 567",
    bankName: "ACB",
    bankAccountNumber: "123456789",
    bankAccountHolder: "Trần Văn Tuấn",
    reviews: [
      {
        id: "rv1",
        date: "2026-08-15",
        stageId: "s1",
        rating: 5,
        note: "Thi công móng đúng tiến độ, cẩn thận, nghiệm thu không có vấn đề gì.",
      },
      {
        id: "rv2",
        date: "2026-09-26",
        stageId: "s1",
        rating: 4,
        note: "Chất lượng phần thô tốt, nhưng báo tiến độ qua điện thoại hơi chậm.",
      },
    ],
  },
  {
    id: "ct2",
    name: "Anh Minh",
    role: "Thợ điện nước",
    phone: "0912 345 678",
    reviews: [
      {
        id: "rv3",
        date: "2026-10-21",
        stageId: "s2",
        rating: 3,
        note: "Làm xong đúng hạn nhưng có vài điểm đấu nối phải sửa lại sau khi kiểm tra.",
      },
    ],
  },
  {
    id: "ct3",
    name: "Chị Hoa",
    role: "Cung cấp gạch - Viglacera",
    phone: "0988 777 666",
    reviews: [
      {
        id: "rv4",
        date: "2026-11-12",
        stageId: "s2",
        rating: 5,
        note: "Giao hàng đúng hẹn, gạch đúng mẫu đã chọn, đóng gói cẩn thận.",
      },
    ],
  },
];

export const mockContractRecords: ContractRecord[] = [
  {
    id: "con1",
    contractNumber: "HĐTC-2026/01",
    title: "Hợp đồng thi công phần thô",
    contactId: "ct1",
    value: 450_000_000,
    vatPercent: 8,
    signedDate: "2026-07-01",
    completionDate: "2026-09-25",
    status: "signed",
    installments: [
      {
        id: "inst1",
        label: "Đợt 1: Đặt cọc & ký hợp đồng",
        amount: 48_600_000,
        paid: true,
        paidDate: "2026-07-01",
        expenseId: "e-con1-1",
      },
      {
        id: "inst2",
        label: "Đợt 2: Hoàn thành phần móng",
        amount: 97_200_000,
        paid: true,
        paidDate: "2026-08-15",
        expenseId: "e-con1-2",
      },
      {
        id: "inst3",
        label: "Đợt 3: Hoàn thành phần thô",
        amount: 145_800_000,
        paid: false,
      },
    ],
    attachments: [],
  },
  {
    id: "con2",
    contractNumber: "HĐCC-2026/03",
    title: "Hợp đồng cung cấp gạch ốp lát",
    contactId: "ct3",
    value: 42_000_000,
    vatPercent: 10,
    signedDate: "2026-10-05",
    status: "completed",
    installments: [
      {
        id: "inst4",
        label: "Thanh toán toàn bộ khi giao hàng",
        amount: 46_200_000,
        paid: true,
        paidDate: "2026-11-12",
        expenseId: "e-con2-1",
      },
    ],
    attachments: [],
  },
];

export const mockFloors: Floor[] = [
  { id: "floor1", order: 1, name: "Tầng trệt", areaM2: 65 },
  { id: "floor2", order: 2, name: "Tầng 1", areaM2: 60 },
];

export const mockRooms: Room[] = [
  { id: "room1", name: "Phòng bếp", floorId: "floor1", kind: "kitchen" },
  { id: "room2", name: "Phòng ngủ chính", floorId: "floor2", kind: "bedroom" },
  { id: "room3", name: "WC tầng 1", floorId: "floor2", kind: "bathroom" },
];

export const mockEvidenceRecords: EvidenceRecord[] = [
  {
    id: "ev1",
    roomId: "room1",
    checkpointType: "before_plaster",
    photoSeed: "dien",
    date: "2026-10-12",
    confirmedBy: "Anh Minh (thợ điện nước)",
    pins: [
      { id: "p1", x: 30, y: 45, label: "Đường cấp nước lạnh", note: "Cách góc trái 40cm, cao 60cm" },
      { id: "p2", x: 65, y: 30, label: "Ổ cắm bếp từ", note: "Cao 110cm so với sàn" },
    ],
  },
  {
    id: "ev2",
    roomId: "room3",
    checkpointType: "before_tiling",
    photoSeed: "leak",
    date: "2026-11-05",
    confirmedBy: "Anh Tuấn (thầu chính)",
    pins: [
      { id: "p3", x: 50, y: 60, label: "Hố ga thoát sàn", note: "Chính giữa khu tắm đứng" },
    ],
  },
];

const mockJourneyPhases: JourneyPhase[] = [
  {
    id: "phase1",
    templateKey: "prepare",
    order: 1,
    name: "Chuẩn bị và xác định nhu cầu",
    description: "Xác định mục tiêu, ngân sách và mong muốn của gia đình.",
    outcome: "Gia đình thống nhất nhu cầu, ngân sách dự kiến.",
    applicable: true,
    status: "done",
    startDate: "2026-06-15",
    endDate: "2026-06-30",
  },
  {
    id: "phase2",
    templateKey: "design_legal",
    order: 2,
    name: "Thiết kế và pháp lý",
    description: "Lên bản vẽ thiết kế và hoàn tất thủ tục pháp lý.",
    outcome: "Có bản vẽ và giấy phép xây dựng.",
    applicable: true,
    status: "done",
    startDate: "2026-07-01",
    endDate: "2026-07-20",
  },
  {
    id: "phase3",
    templateKey: "contractor",
    order: 3,
    name: "Chọn thầu và ký hợp đồng",
    description: "Tìm, so sánh và ký hợp đồng với nhà thầu.",
    outcome: "Ký hợp đồng với thầu phù hợp.",
    applicable: true,
    status: "done",
    startDate: "2026-07-01",
    endDate: "2026-07-20",
  },
  {
    id: "phase4",
    templateKey: "foundation_structure",
    order: 4,
    name: "Móng và phần thô",
    description: "Thi công móng, khung và kết cấu chính.",
    outcome: "Hoàn thành phần thô, nghiệm thu kết cấu.",
    applicable: true,
    status: "done",
    startDate: "2026-07-18",
    endDate: "2026-10-01",
    linkedStageIds: ["s1"],
  },
  {
    id: "phase5",
    templateKey: "mep",
    order: 5,
    name: "Điện nước và phần âm",
    description: "Lắp đặt hệ thống điện, cấp thoát nước đi âm.",
    outcome: "Hệ thống điện nước hoạt động ổn định.",
    applicable: true,
    status: "done",
    startDate: "2026-10-13",
    endDate: "2026-11-05",
    linkedStageIds: ["s2"],
  },
  {
    id: "phase6",
    templateKey: "finishing_interior",
    order: 6,
    name: "Hoàn thiện và nội thất",
    description: "Sơn, lát, lắp thiết bị và nội thất.",
    outcome: "Nhà hoàn thiện, sẵn sàng nghiệm thu.",
    applicable: true,
    status: "doing",
    startDate: "2026-10-02",
    linkedStageIds: ["s2", "s3"],
  },
  {
    id: "phase7",
    templateKey: "handover",
    order: 7,
    name: "Nghiệm thu và bàn giao",
    description: "Kiểm tra tổng thể và nhận bàn giao nhà.",
    outcome: "Nghiệm thu đạt, nhận bàn giao chìa khóa.",
    applicable: true,
    status: "todo",
    startDate: "2026-12-17",
    endDate: "2026-12-28",
    linkedStageIds: ["s2"],
  },
  {
    id: "phase8",
    templateKey: "move_in",
    order: 8,
    name: "Vào ở và bảo trì",
    description: "Dọn vào ở và theo dõi bảo hành, bảo trì.",
    outcome: "Ổn định sinh hoạt, theo dõi các mục bảo hành.",
    applicable: true,
    status: "todo",
  },
];

export const mockProjectCharter: ProjectCharter = {
  goals: {
    purpose: "long_term",
    expectedOccupants: 4,
    familyExpectations: "Có phòng ngủ tầng trệt cho ông bà, không gian bếp mở, nhiều ánh sáng tự nhiên.",
    priorities: ["durability", "function", "budget"],
    mustHaves: [
      { id: "mh1", text: "Phòng ngủ tầng trệt cho bố mẹ" },
      { id: "mh2", text: "Sân phơi đồ thoáng" },
    ],
    completionCriteria: [
      { id: "cc1", text: "Hoàn thành trước Tết" },
      { id: "cc2", text: "Không vượt quá 10% ngân sách dự kiến" },
    ],
  },
  scope: {
    landAreaM2: 80,
    groundFloorAreaM2: 65,
    totalFloorAreaM2: 180,
    aboveGroundFloors: 3,
    basementFloors: 0,
    bedrooms: 4,
    bathrooms: 3,
    style: "Hiện đại tối giản",
    scopeIncluded: ["design", "legal", "structure", "mep", "finishing"],
    scopeExcludedNote: "Không bao gồm nội thất rời (giường, tủ, sofa) và cảnh quan ngoài nhà.",
  },
  journeyPhases: mockJourneyPhases,
  currentPhaseId: "phase6",
};
