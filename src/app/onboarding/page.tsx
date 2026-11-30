"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Hammer,
  Paintbrush,
  Sofa,
  ChevronLeft,
  Building2,
  Layers,
  Tent,
  Minus,
  Plus,
  UserRound,
  HardHat,
  Store,
  PencilRuler,
  MoreHorizontal,
  Sparkles,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FloorPlanEditor } from "@/components/charter/FloorPlanEditor";
import { useAppStore, useStoreHydrated } from "@/lib/store";
import { useSyncStatusStore } from "@/lib/sync-status-store";
import { useAuthStore } from "@/lib/auth-store";
import { useSignOut } from "@/lib/use-sign-out";
import { ProjectType, UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Bấm +/- thay vì gõ số — nhanh hơn nhiều so với bật bàn phím cho một con số nhỏ (0-9 tầng). */
function FloorCountRow({
  icon: Icon,
  label,
  value,
  onChange,
  min = 0,
}: {
  icon: typeof Building2;
  label: string;
  value: number | undefined;
  onChange: (next: number | undefined) => void;
  min?: number;
}) {
  const count = value ?? 0;
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 rounded-xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
          <Icon size={18} />
        </div>
        <span className="font-medium text-[15px] truncate">{label}</span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          disabled={count <= min}
          onClick={() => onChange(count - 1)}
          aria-label={`Giảm ${label}`}
          className="h-9 w-9 rounded-full bg-surface-2 flex items-center justify-center disabled:opacity-40"
        >
          <Minus size={16} />
        </button>
        <span className="w-5 text-center text-lg font-semibold tabular-nums">{count}</span>
        <button
          type="button"
          onClick={() => onChange(count + 1)}
          aria-label={`Tăng ${label}`}
          className="h-9 w-9 rounded-full bg-surface-2 flex items-center justify-center"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

type Screen = "welcome" | "comingSoon" | 1 | 2 | 3 | 4 | 5 | 6;

const ROLE_LABELS: Record<Exclude<UserRole, "homeowner">, string> = {
  contractor: "Nhà thầu / Đội thi công",
  showroom: "Showroom / Nhà cung cấp vật liệu",
  architect: "Kiến trúc sư / Thiết kế",
  other: "vai trò này",
};

const ROLE_OPTIONS: { value: UserRole; label: string; icon: typeof Home }[] = [
  { value: "homeowner", label: "Chủ nhà", icon: UserRound },
  { value: "contractor", label: "Nhà thầu / Đội thi công", icon: HardHat },
  { value: "showroom", label: "Showroom / Nhà cung cấp vật liệu", icon: Store },
  { value: "architect", label: "Kiến trúc sư / Thiết kế", icon: PencilRuler },
  { value: "other", label: "Khác", icon: MoreHorizontal },
];

const PROJECT_TYPES: { value: ProjectType; label: string; icon: typeof Home }[] = [
  { value: "new", label: "Xây nhà mới", icon: Hammer },
  { value: "renovate", label: "Sửa chữa / cải tạo", icon: Paintbrush },
  { value: "interior", label: "Hoàn thiện nội thất", icon: Sofa },
];

const NAME_EXAMPLES = ["Tổ ấm của mình", "Nhà gia đình", "Ngôi nhà đầu tiên"];

export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // "Thêm nhà mới" từ trang Tài khoản của tôi điều hướng tới đây kèm
  // ?newHome=1 — tái dùng y hệt wizard onboarding để tạo thêm 1 nhà KHÁC cho
  // cùng tài khoản, thay vì phải xây 1 luồng riêng.
  const isAddingNewHome = searchParams.get("newHome") === "1";
  const authUser = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const updateCharterScope = useAppStore((s) => s.updateCharterScope);
  const generateFloorsFromCounts = useAppStore((s) => s.generateFloorsFromCounts);
  const onboardingDone = useAppStore((s) => s.onboardingDone);
  // Khi đăng nhập Google trên máy/trình duyệt mới, dữ liệu local lúc vừa tải
  // trang còn rỗng (onboardingDone=false) nên bị đưa vào đây TRƯỚC KHI
  // CloudSyncManager kịp tải xong dữ liệu thật từ tài khoản. Trước đây xử lý
  // bằng cách tự thoát ra SAU KHI dữ liệu thật về tới (kèm 1 link "Đã có dữ
  // liệu?" phòng hờ) — nhưng vậy thì màn hình welcome vẫn chớp qua trước,
  // gây hiểu lầm. Giờ CHẶN HẲN việc hiện welcome cho tới khi local đã khôi
  // phục xong (hydrated) VÀ CloudSyncManager thử tải cloud xong (!isSyncing)
  // — khi đó welcome chỉ hiện ra khi CHẮC CHẮN tài khoản chưa có dữ liệu,
  // nên không cần link thoát hiểm nữa.
  const hydrated = useStoreHydrated();
  const isSyncing = useSyncStatusStore((s) => s.isSyncing);
  const waitingForData = !isAddingNewHome && (!hydrated || isSyncing);

  useEffect(() => {
    if (onboardingDone && !isAddingNewHome) router.replace("/home");
  }, [onboardingDone, isAddingNewHome, router]);

  // "Thêm nhà mới" bỏ qua cả welcome LẪN bước chọn vai trò — vai trò là
  // thuộc tính của NGƯỜI DÙNG (hỏi 1 lần là đủ), không cần hỏi lại cho mỗi
  // ngôi nhà thêm vào sau.
  const [screen, setScreen] = useState<Screen>(isAddingNewHome ? 2 : "welcome");
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [type, setType] = useState<ProjectType | null>(null);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [aboveGroundFloors, setAboveGroundFloors] = useState<number | undefined>(1);
  const [basementFloors, setBasementFloors] = useState<number | undefined>(undefined);
  const [roofFloors, setRoofFloors] = useState<number | undefined>(undefined);
  const [floorsGenerated, setFloorsGenerated] = useState(false);

  // Chỉ hỏi quy mô tầng/phòng khi xây mới — sửa chữa/hoàn thiện nội thất
  // thường chỉ tác động 1 phần căn nhà, hỏi số tầng/phòng tổng thể lúc này
  // không có nhiều ý nghĩa (đã có thể bổ sung sau ở Kế hoạch ngôi nhà).
  // 2 bước riêng: trước hỏi SỐ TẦNG, sau đó mới đi vào chi tiết số phòng
  // CỦA TỪNG TẦNG (chứ không hỏi gộp số phòng ngủ/vệ sinh của cả nhà).
  const totalSteps = type === "new" ? 6 : 4;

  // Dù bấm "Tiếp tục" (đi vào chi tiết số phòng) hay "Bỏ qua, nhập sau" (vào
  // thẳng bước ngân sách), số tầng đã nhập ở bước này vẫn được dùng để tạo
  // sẵn danh sách tầng — "bỏ qua" chỉ bỏ qua phần XEM CHI TIẾT từng tầng,
  // không có nghĩa là bỏ luôn số tầng vừa nhập (dễ hiểu lầm, đã có người
  // tưởng "bỏ qua" làm mất luôn số liệu).
  const ensureFloorsGenerated = () => {
    if (!floorsGenerated) {
      generateFloorsFromCounts(aboveGroundFloors, basementFloors, undefined, roofFloors);
      setFloorsGenerated(true);
    }
  };

  const handleFloorsContinue = () => {
    ensureFloorsGenerated();
    setScreen(5);
  };

  const handleFloorsSkip = () => {
    ensureFloorsGenerated();
    setScreen(totalSteps);
  };

  const goFinish = () => {
    completeOnboarding({
      type: type ?? "new",
      name: name.trim() || "Nhà của tôi",
      budget,
      startDate: startDate || undefined,
      userRole: userRole ?? undefined,
    });
    if (type === "new" && (aboveGroundFloors || basementFloors)) {
      updateCharterScope({ aboveGroundFloors, basementFloors });
    }
    router.replace("/home");
  };

  if (waitingForData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AnimatePresence mode="wait">
        {screen === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col px-6 pt-6 pb-10 max-w-md mx-auto w-full"
          >
            {authUser && (
              <div className="flex items-center gap-2 mb-6 text-xs text-text-secondary">
                {authUser.avatarUrl ? (
                  <img
                    src={authUser.avatarUrl}
                    alt=""
                    className="h-6 w-6 rounded-full shrink-0 object-cover"
                  />
                ) : (
                  <div className="h-6 w-6 rounded-full bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                    <UserRound size={12} />
                  </div>
                )}
                <span className="truncate flex-1 min-w-0">
                  Đã đăng nhập {authUser.email ?? authUser.name}
                </span>
                <button
                  onClick={() => setConfirmSignOut(true)}
                  className="flex items-center gap-1 font-medium text-text-primary shrink-0 py-1"
                >
                  <LogOut size={13} /> Đăng xuất
                </button>
              </div>
            )}
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <img
                src="/logo-full.png"
                alt="Nhà Mình"
                className="w-64 max-w-[80%] h-auto mb-6"
              />
              <h1 className="text-[28px] font-semibold leading-snug mb-3">
                Ngôi nhà mơ ước,<br />trong tầm tay.
              </h1>
              <p className="text-text-secondary text-[15px] leading-relaxed max-w-xs">
                Theo dõi tiến độ, quản lý chi phí và lưu giữ mọi thông tin xây nhà — đơn giản
                hơn bao giờ hết.
              </p>
            </div>
            <div className="space-y-3">
              <Button size="lg" className="w-full" onClick={() => setScreen(1)}>
                Bắt đầu ngay
              </Button>
            </div>
          </motion.div>
        )}

        {screen !== "welcome" && (
          <motion.div
            key="wizard"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col px-6 pt-14 pb-8 max-w-md mx-auto w-full"
          >
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() =>
                  setScreen(screen === "comingSoon" || screen === 1 ? "welcome" : ((screen - 1) as Screen))
                }
                aria-label="Quay lại"
                className="h-10 w-10 -ml-2 rounded-full flex items-center justify-center hover:bg-surface-2"
              >
                <ChevronLeft size={22} />
              </button>
              {screen !== "comingSoon" && (
                <span className="text-sm font-medium text-text-secondary">
                  Bước {screen}/{totalSteps}
                </span>
              )}
            </div>

            {screen !== "comingSoon" && (
              <div className="flex gap-1.5 mb-8">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map((n) => (
                  <div
                    key={n}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      n <= screen ? "bg-primary" : "bg-surface-2"
                    )}
                  />
                ))}
              </div>
            )}

            {screen === 1 && (
              <div className="flex-1 flex flex-col">
                <h2 className="text-[22px] font-semibold mb-6">Bạn là ai?</h2>
                <div className="space-y-3">
                  {ROLE_OPTIONS.map((r) => {
                    const Icon = r.icon;
                    const active = userRole === r.value;
                    return (
                      <button
                        key={r.value}
                        onClick={() => setUserRole(r.value)}
                        className={cn(
                          "w-full flex items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-colors",
                          active
                            ? "border-primary bg-primary-light"
                            : "border-border bg-surface"
                        )}
                      >
                        <div
                          className={cn(
                            "h-11 w-11 rounded-xl flex items-center justify-center shrink-0",
                            active ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                          )}
                        >
                          <Icon size={20} />
                        </div>
                        <span className="font-medium text-[15px]">{r.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1" />
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!userRole}
                  onClick={() => setScreen(userRole === "homeowner" ? 2 : "comingSoon")}
                >
                  Tiếp tục
                </Button>
              </div>
            )}

            {screen === "comingSoon" && (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center mb-5">
                  <Sparkles size={28} />
                </div>
                <h2 className="text-[22px] font-semibold mb-2">Sắp ra mắt!</h2>
                <p className="text-text-secondary text-[15px] leading-relaxed max-w-xs mb-8">
                  Tính năng dành cho {userRole && userRole !== "homeowner" ? ROLE_LABELS[userRole] : "vai trò này"}{" "}
                  đang được phát triển. Chúng mình sẽ thông báo ngay khi sẵn sàng!
                </p>
                <Button size="lg" className="w-full" onClick={() => setScreen(1)}>
                  Chọn lại vai trò
                </Button>
              </div>
            )}

            {screen === 2 && (
              <div className="flex-1 flex flex-col">
                <h2 className="text-[22px] font-semibold mb-6">Bạn đang chuẩn bị làm gì?</h2>
                <div className="space-y-3">
                  {PROJECT_TYPES.map((t) => {
                    const Icon = t.icon;
                    const active = type === t.value;
                    return (
                      <button
                        key={t.value}
                        onClick={() => setType(t.value)}
                        className={cn(
                          "w-full flex items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-colors",
                          active
                            ? "border-primary bg-primary-light"
                            : "border-border bg-surface"
                        )}
                      >
                        <div
                          className={cn(
                            "h-11 w-11 rounded-xl flex items-center justify-center",
                            active ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                          )}
                        >
                          <Icon size={20} />
                        </div>
                        <span className="font-medium text-[15px]">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1" />
                <Button size="lg" className="w-full" disabled={!type} onClick={() => setScreen(3)}>
                  Tiếp tục
                </Button>
              </div>
            )}

            {screen === 3 && (
              <div className="flex-1 flex flex-col">
                <h2 className="text-[22px] font-semibold mb-2">Đặt tên cho ngôi nhà của bạn</h2>
                <p className="text-text-secondary text-sm mb-6">
                  Tên này sẽ xuất hiện trên trang chủ của bạn.
                </p>
                <Input
                  autoFocus
                  placeholder="Ví dụ: Tổ ấm của mình"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mb-4"
                />
                <div className="flex flex-wrap gap-2 mb-6">
                  {NAME_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => setName(ex)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-surface-2 text-text-secondary hover:bg-border"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
                <div className="flex-1" />
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!name.trim()}
                  onClick={() => setScreen(4)}
                >
                  Tiếp tục
                </Button>
              </div>
            )}

            {screen === 4 && type === "new" && (
              <div className="flex-1 flex flex-col">
                <div className="h-16 w-16 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center mb-4">
                  <Building2 size={30} />
                </div>
                <h2 className="text-[22px] font-semibold mb-2">Nhà có bao nhiêu tầng?</h2>
                <p className="text-text-secondary text-sm mb-6">
                  Bước tiếp theo sẽ giúp bạn khai báo số phòng cho từng tầng.
                </p>
                <div className="space-y-3">
                  <FloorCountRow
                    icon={Building2}
                    label="Số tầng nổi"
                    value={aboveGroundFloors}
                    onChange={setAboveGroundFloors}
                    min={1}
                  />
                  <FloorCountRow
                    icon={Layers}
                    label="Số tầng hầm"
                    value={basementFloors}
                    onChange={setBasementFloors}
                  />
                  <FloorCountRow
                    icon={Tent}
                    label="Số tầng tum"
                    value={roofFloors}
                    onChange={setRoofFloors}
                  />
                </div>

                <div className="flex-1" />
                <Button size="lg" className="w-full" onClick={handleFloorsContinue}>
                  Tiếp tục
                </Button>
                <button
                  onClick={handleFloorsSkip}
                  className="text-sm text-text-secondary mt-3 text-center underline"
                >
                  Bỏ qua, nhập sau
                </button>
              </div>
            )}

            {screen === 5 && type === "new" && (
              <div className="flex-1 flex flex-col">
                <h2 className="text-[22px] font-semibold mb-2">Bố trí phòng theo từng tầng</h2>
                <div className="flex-1 overflow-y-auto -mx-6 px-6">
                  <FloorPlanEditor />
                </div>
                <Button size="lg" className="w-full mt-5" onClick={() => setScreen(totalSteps)}>
                  Tiếp tục
                </Button>
                <button
                  onClick={() => setScreen(totalSteps)}
                  className="text-sm text-text-secondary mt-3 text-center underline"
                >
                  Bỏ qua, nhập sau
                </button>
              </div>
            )}

            {screen === totalSteps && (
              <div className="flex-1 flex flex-col">
                <h2 className="text-[22px] font-semibold mb-2">Ngân sách dự kiến là bao nhiêu?</h2>
                <p className="text-text-secondary text-sm mb-6">
                  Giúp bạn theo dõi chi phí dễ dàng hơn. Có thể bỏ qua nếu chưa chắc.
                </p>
                <CurrencyInput value={budget} onChange={setBudget} autoFocus />

                <div className="mt-5">
                  <label className="block text-sm font-medium mb-1.5">
                    Ngày bắt đầu dự kiến{" "}
                    <span className="text-text-secondary font-normal">(không bắt buộc)</span>
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="flex-1" />
                <Button size="lg" className="w-full" onClick={goFinish}>
                  Hoàn tất
                </Button>
                {budget === 0 && (
                  <button
                    onClick={goFinish}
                    className="text-sm text-text-secondary mt-3 text-center underline"
                  >
                    Bỏ qua, nhập sau
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {authUser && (
        <ConfirmDialog
          open={confirmSignOut}
          danger={false}
          title="Đăng xuất?"
          description="Mọi dữ liệu của bạn đã được lưu an toàn trên tài khoản Google này — chỉ cần đăng nhập lại bất cứ lúc nào để tiếp tục."
          confirmLabel="Đăng xuất"
          onCancel={() => setConfirmSignOut(false)}
          onConfirm={async () => {
            await signOut();
            setConfirmSignOut(false);
          }}
        />
      )}
    </div>
  );
}
