"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home as HomeIcon, Plus, Pencil, Trash2, Check } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Sheet } from "@/components/ui/Sheet";
import { useAuthStore } from "@/lib/auth-store";
import { useAppStore, getAppStateSnapshot } from "@/lib/store";
import { useMyHomesStore } from "@/lib/my-homes-store";
import { HomeSummary, deleteHome, listMyHomes, renameHome } from "@/lib/my-homes";
import { pullAppData, setLastSyncedUserId, startCloudSync, stopCloudSync } from "@/lib/cloud-sync";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = {
  new: "Xây nhà mới",
  renovate: "Sửa chữa / cải tạo",
  interior: "Hoàn thiện nội thất",
};

/**
 * "Tài khoản của tôi" — quản lý nhiều ngôi nhà đang xây dưới cùng 1 tài
 * khoản Google. Mỗi nhà có chi phí/tiến độ/nhật ký/hợp đồng... tách biệt
 * hoàn toàn (xem home_id trong supabase/schema.sql) — chuyển qua lại giống
 * như đổi giữa 2 tài khoản khác nhau.
 */
export default function AccountPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const loadRemoteState = useAppStore((s) => s.loadRemoteState);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const setLastActiveHomeId = useMyHomesStore((s) => s.setLastActiveHomeId);

  const [homes, setHomes] = useState<HomeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<HomeSummary | null>(null);
  const [newName, setNewName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<HomeSummary | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const list = await listMyHomes(user.id);
    setHomes(list);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải lại danh sách nhà mỗi khi vào trang hoặc sau khi đổi tên/xóa
    refresh();
  }, [refresh]);

  if (!user) {
    return (
      <div className="pb-6">
        <PageHeader title="Tài khoản của tôi" onBack />
        <div className="px-5">
          <Card className="p-4">
            <p className="text-sm text-text-secondary">
              Đăng nhập bằng Google ở Cài đặt để quản lý nhiều ngôi nhà.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  const handleSwitch = async (home: HomeSummary) => {
    if (home.id === homeProfile?.id || switchingId) return;
    setSwitchingId(home.id);
    try {
      const remote = await pullAppData(user.id, home.id);
      if (!remote) {
        notify.error("Không tải được dữ liệu nhà này, thử lại sau nhé.");
        return;
      }
      loadRemoteState(remote);
      const key = `${user.id}:${user.id}:${home.id}`;
      setLastSyncedUserId(key);
      setLastActiveHomeId(home.id);
      startCloudSync(user.id, home.id);
      notify.success(`Đã chuyển sang "${home.name}"`);
      router.push("/home");
    } finally {
      setSwitchingId(null);
    }
  };

  const handleAddNew = () => {
    // Dừng đồng bộ của nhà ĐANG MỞ trước khi dọn state — nếu không, bước xóa
    // rooms/floors ngay dưới đây sẽ bị coi là "thay đổi" và tự đẩy lên,
    // ghi đè mất tầng/phòng thật của nhà cũ trên Supabase.
    stopCloudSync();
    // Xóa sạch tầng/phòng của nhà đang mở trước khi vào wizard tạo nhà MỚI —
    // generateFloorsFromCounts() tự chặn (return false) nếu floors đang có
    // sẵn dữ liệu, nên nếu không xóa trước, nhà mới sẽ "thừa kế" nhầm tầng/
    // phòng của nhà cũ. Không dùng resetDemo() (xóa toàn bộ + đổi
    // onboardingDone) vì sẽ kích hoạt lại CloudSyncManager giữa chừng và có
    // thể tự kéo dữ liệu nhà CŨ về trong lúc đang ở wizard nhà MỚI.
    useAppStore.setState({ rooms: [], floors: [] });
    router.push("/onboarding?newHome=1");
  };

  const handleRenameSave = async () => {
    if (!renaming || !newName.trim()) return;
    const ok = await renameHome(renaming.id, newName.trim());
    if (!ok) {
      notify.error("Không đổi tên được, thử lại nhé.");
      return;
    }
    // Nếu đang đổi tên ĐÚNG nhà đang mở, cập nhật luôn local để không phải tải lại.
    if (renaming.id === homeProfile?.id) {
      const snapshot = getAppStateSnapshot(useAppStore.getState());
      if (snapshot.homeProfile) {
        loadRemoteState({ ...snapshot, homeProfile: { ...snapshot.homeProfile, name: newName.trim() } });
      }
    }
    notify.success("Đã đổi tên");
    setRenaming(null);
    refresh();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const wasActive = confirmDelete.id === homeProfile?.id;
    const ok = await deleteHome(confirmDelete.id);
    setConfirmDelete(null);
    if (!ok) {
      notify.error("Không xóa được, thử lại nhé.");
      return;
    }
    notify.success("Đã xóa nhà");
    if (wasActive) {
      // Mọi dữ liệu local đang là của nhà vừa xóa — xóa sạch rồi để
      // CloudSyncManager/onboarding tự xử lý tiếp (chuyển sang nhà còn lại
      // nếu có, hoặc bắt đầu onboarding nếu đây là nhà cuối cùng).
      resetDemo();
      setLastActiveHomeId(null);
    }
    refresh();
  };

  return (
    <div className="pb-6">
      <PageHeader title="Tài khoản của tôi" onBack subtitle={user.email} />

      <div className="px-5 space-y-3">
        {loading && <p className="text-sm text-text-secondary text-center py-6">Đang tải...</p>}

        {!loading && homes.length === 0 && (
          <Card className="p-4">
            <p className="text-sm text-text-secondary">Chưa có ngôi nhà nào.</p>
          </Card>
        )}

        {homes.map((h) => {
          const isActive = h.id === homeProfile?.id;
          return (
            <Card key={h.id} className={cn("p-4", isActive && "border-primary")}>
              <button
                type="button"
                onClick={() => handleSwitch(h)}
                disabled={switchingId === h.id}
                className="w-full flex items-center gap-3 text-left"
              >
                <div
                  className={cn(
                    "h-11 w-11 rounded-2xl flex items-center justify-center shrink-0",
                    isActive ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                  )}
                >
                  <HomeIcon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[15px] truncate">{h.name}</p>
                  <p className="text-xs text-text-secondary">{TYPE_LABEL[h.type] ?? h.type}</p>
                </div>
                {isActive ? (
                  <span className="flex items-center gap-1 text-xs font-medium text-primary shrink-0">
                    <Check size={14} /> Đang mở
                  </span>
                ) : (
                  switchingId === h.id && (
                    <span className="text-xs text-text-secondary shrink-0">Đang chuyển...</span>
                  )
                )}
              </button>
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setRenaming(h);
                    setNewName(h.name);
                  }}
                >
                  <Pencil size={14} /> Đổi tên
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-danger"
                  onClick={() => setConfirmDelete(h)}
                >
                  <Trash2 size={14} /> Xóa
                </Button>
              </div>
            </Card>
          );
        })}

        <Button variant="outline" className="w-full" onClick={handleAddNew}>
          <Plus size={16} /> Thêm nhà mới
        </Button>
      </div>

      <Sheet open={!!renaming} onClose={() => setRenaming(null)} title="Đổi tên ngôi nhà">
        <div className="pt-1 space-y-4">
          <Input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Button className="w-full" disabled={!newName.trim()} onClick={handleRenameSave}>
            Lưu
          </Button>
        </div>
      </Sheet>

      <ConfirmDialog
        open={!!confirmDelete}
        title={`Xóa "${confirmDelete?.name}"?`}
        description="Toàn bộ chi phí, tiến độ, nhật ký, hợp đồng... của nhà này sẽ bị xóa vĩnh viễn, không thể hoàn tác."
        confirmLabel="Xóa"
        danger
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
