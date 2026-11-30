"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { useAppStore, getAppStateSnapshot } from "@/lib/store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { useMyHomesStore } from "@/lib/my-homes-store";
import { useSyncStatusStore } from "@/lib/sync-status-store";
import { listMyHomes } from "@/lib/my-homes";
import {
  COLLABORATOR_WRITE_TABLES,
  getLastSyncedUserId,
  isPushPending,
  pullAppData,
  pushAppData,
  setLastSyncedUserId,
  startCloudSync,
  stopCloudSync,
} from "@/lib/cloud-sync";
import { notify } from "@/lib/toast";

/**
 * Mounted once ở AppShell — khi đăng nhập Google, tự đồng bộ dữ liệu app
 * (tiến độ, chi phí, nhật ký...) lên Supabase để xem được trên nhiều thiết bị.
 *
 * Supabase LUÔN là nguồn dữ liệu chính: nếu tài khoản đã có dữ liệu đám mây,
 * dữ liệu đó được tải về và GHI ĐÈ lên dữ liệu đang có trên máy (không hỏi
 * lại người dùng) — tránh hộp thoại "Dùng dữ liệu nào?" bị lặp lại mỗi lần
 * mở app do nhiều thiết bị/tab tranh nhau đồng bộ ngược. Dữ liệu máy chỉ được
 * đẩy lên khi tài khoản CHƯA có gì trên đám mây.
 *
 * MỘT TÀI KHOẢN CÓ THỂ CÓ NHIỀU NHÀ (xem lib/my-homes.ts) — mọi lần đọc/ghi
 * đều phải khóa theo CẢ (userId, homeId), không chỉ userId, để không lẫn dữ
 * liệu giữa các nhà của cùng 1 tài khoản. "Nhà đang mở" xác định theo thứ tự:
 * 1. `homeProfile.id` đang có sẵn trong local state (đang dùng app bình
 *    thường, hoặc vừa tạo/chuyển sang nhà khác).
 * 2. `lastActiveHomeId` (my-homes-store, lưu trên máy) — vừa mở app/đăng
 *    nhập lại trên máy NÀY, local state rỗng nhưng máy này nhớ lần trước
 *    đang xem nhà nào.
 * 3. Hỏi Supabase xem tài khoản có nhà nào không (đăng nhập trên máy MỚI,
 *    máy chưa từng nhớ gì) — lấy nhà đầu tiên tìm được.
 * Nếu cả 3 đều không ra home_id (tài khoản hoàn toàn mới), không có gì để
 * đồng bộ — chờ onboarding tạo nhà đầu tiên (homeProfile.id xuất hiện, effect
 * này tự chạy lại).
 *
 * Mỗi tài khoản Google là MỘT người dùng riêng — dữ liệu không được phép lẫn
 * giữa các tài khoản. Vì `signInWithOAuth` chuyển hướng cả trang (component
 * này mount lại từ đầu sau khi đăng nhập), không thể chỉ dựa vào state trong
 * component để biết "trước đó đang là tài khoản/nhà nào" — phải lưu ở
 * localStorage riêng (xem getLastSyncedUserId). Nếu máy này vừa đồng bộ cho
 * MỘT tài khoản/nhà khác (khác khóa hiện tại), dữ liệu cũ trên máy chắc chắn
 * không phải của tài khoản/nhà mới — phải xóa sạch trước khi quyết định
 * kéo/đẩy, tránh đẩy nhầm dữ liệu "lạ" lên tài khoản/nhà mới.
 *
 * Thầu được mời (xem lib/collaboration.ts) dùng CHÍNH component này để đồng
 * bộ, nhưng `targetUserId`/`targetHomeId` lúc đó là id của CHỦ NHÀ và NGÔI
 * NHÀ CỤ THỂ được mời (activeAs.ownerUserId/homeId), không phải tài khoản
 * Google của thầu — nên dữ liệu local luôn phản ánh đúng "đang xem nhà của
 * ai". Thầu không được tự khởi tạo dữ liệu (bỏ qua nhánh "chưa có gì trên
 * cloud thì đẩy local lên"), và chỉ được PUSH vào các bảng nhật ký/bằng
 * chứng — khớp với policy RLS *_collaborator_write.
 */
export function CloudSyncManager() {
  const init = useAuthStore((s) => s.init);
  const user = useAuthStore((s) => s.user);
  const loadRemoteState = useAppStore((s) => s.loadRemoteState);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const localHomeId = useAppStore((s) => s.homeProfile?.id);
  const activeAs = useCollaborationStore((s) => s.activeAs);
  const lastActiveHomeId = useMyHomesStore((s) => s.lastActiveHomeId);
  const setLastActiveHomeId = useMyHomesStore((s) => s.setLastActiveHomeId);
  const setSyncing = useSyncStatusStore((s) => s.setSyncing);

  const syncedKey = useRef<string | null>(null);
  // Ghi nhớ userId/homeId đang đồng bộ để dùng lại khi tab được mở lại sau
  // khi ẩn lâu (xem effect visibilitychange bên dưới) — xử lý 1 phần rủi ro
  // nhiều thiết bị/người cùng mở 1 nhà: thiết bị A không tự biết thiết bị B
  // vừa thêm dữ liệu mới trong lúc tab này bị ẩn, nên lần tự lưu kế tiếp của
  // A (dùng snapshot local CŨ) có thể xóa mất dữ liệu B vừa thêm. Không giải
  // quyết triệt để (cần đồng bộ thời gian thực), chỉ giảm bớt cửa sổ rủi ro.
  const activeSyncRef = useRef<{ userId: string; homeId: string } | null>(null);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    let hiddenAt: number | null = null;
    const REFRESH_AFTER_HIDDEN_MS = 60_000;

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      const wasHiddenFor = hiddenAt ? Date.now() - hiddenAt : 0;
      hiddenAt = null;
      if (wasHiddenFor < REFRESH_AFTER_HIDDEN_MS) return;
      const sync = activeSyncRef.current;
      // Nếu local đang có thay đổi chưa kịp đẩy lên (isPushPending), KHÔNG
      // tải lại — tránh ghi đè mất chính thay đổi local chưa đồng bộ đó.
      if (!sync || isPushPending()) return;
      pullAppData(sync.userId, sync.homeId).then((remote) => {
        if (remote) loadRemoteState(remote);
      });
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [loadRemoteState]);

  useEffect(() => {
    if (!user) {
      if (syncedKey.current) {
        stopCloudSync();
        syncedKey.current = null;
      }
      activeSyncRef.current = null;
      // Không đăng nhập thì không có gì để đồng bộ — AppShell không cần đợi
      // thêm (trong thực tế hiếm khi xảy ra vì AuthGate chỉ mount component
      // này sau khi đã có user, nhưng vẫn xử lý cho chắc).
      setSyncing(false);
      return;
    }

    const isCollaborator = !!activeAs;
    const targetUserId = activeAs?.ownerUserId ?? user.id;

    setSyncing(true);
    (async () => {
      try {
        let targetHomeId = isCollaborator ? activeAs.homeId : localHomeId;
        if (!targetHomeId && !isCollaborator) {
          targetHomeId = lastActiveHomeId ?? undefined;
          if (!targetHomeId) {
            const homes = await listMyHomes(targetUserId);
            targetHomeId = homes[0]?.id;
          }
        }
        if (!targetHomeId) return;

        const key = `${user.id}:${targetUserId}:${targetHomeId}`;
        if (syncedKey.current === key) return;
        syncedKey.current = key;

        const lastKey = getLastSyncedUserId();
        // CHỈ coi là "dữ liệu lạ còn sót từ tài khoản/nhà khác" (cần xoá
        // trước khi kéo/đẩy) khi local hiện tại KHÔNG PHẢI đang là chính
        // nhà sắp đồng bộ — nếu không có điều kiện `localHomeId !==
        // targetHomeId`, luồng "Thêm nhà mới" sẽ bị dính oan: completeOnboarding()
        // vừa tạo xong homeProfile MỚI hợp lệ ở local (localHomeId đã bằng
        // targetHomeId), nhưng lastSyncedUserId trên máy vẫn còn là khoá của
        // nhà CŨ (handleAddNew() không cập nhật nó) → lastKey !== key đúng,
        // resetDemo() xoá sạch luôn nhà vừa tạo TRƯỚC KHI kịp đẩy lên
        // Supabase, khiến nhà mới "biến mất" ngay cả khi wizard chạy không
        // báo lỗi gì (và kéo theo lỗi khoá ngoại ở các bảng con như floors).
        if (lastKey && lastKey !== key && localHomeId !== targetHomeId) {
          resetDemo();
        }

        const remote = await pullAppData(targetUserId, targetHomeId);
        if (!remote) {
          if (isCollaborator) {
            // Thầu không được tự tạo dữ liệu cho nhà người khác — nếu chưa
            // kéo được gì (lỗi mạng, hoặc chủ nhà chưa từng đồng bộ) thì
            // dừng lại, không đẩy dữ liệu rỗng/local lên đè mất dữ liệu
            // thật của chủ nhà.
            notify.error("Không tải được dữ liệu của nhà này, thử lại sau nhé.");
            return;
          }
          const pushedOk = await pushAppData(
            targetUserId,
            targetHomeId,
            getAppStateSnapshot(useAppStore.getState())
          );
          if (!pushedOk) {
            // QUAN TRỌNG: trước đây không kiểm tra kết quả ở đây — nếu lần
            // đẩy đầu tiên này thất bại (vd bảng "homes" bị lỗi), code vẫn
            // chạy tiếp coi như đã đồng bộ xong (setLastSyncedUserId/
            // startCloudSync), khiến các bảng con tham chiếu home_id (project_charter,
            // floors...) cứ tiếp tục vỡ khoá ngoại âm thầm ở mọi lần đẩy sau,
            // không ai biết để xử lý. Dừng lại và báo lỗi ngay, giống hệt
            // cách runPush() đã làm cho các lần đẩy sau đó.
            notify.error(
              "Không đồng bộ được dữ liệu ngôi nhà mới lên tài khoản — thử lại sau khi mạng ổn định."
            );
            return;
          }
          setLastSyncedUserId(key);
          setLastActiveHomeId(targetHomeId);
          activeSyncRef.current = { userId: targetUserId, homeId: targetHomeId };
          startCloudSync(targetUserId, targetHomeId);
          return;
        }
        loadRemoteState(remote);
        setLastSyncedUserId(key);
        activeSyncRef.current = { userId: targetUserId, homeId: targetHomeId };
        if (!isCollaborator) setLastActiveHomeId(targetHomeId);
        // Không báo toast ở đây nữa — việc này chạy lại mỗi lần mở/tải lại
        // app (không chỉ lúc đăng nhập lần đầu), báo liên tục sẽ gây phiền
        // hơn là hữu ích. Lỗi thật sự (vd thầu không tải được dữ liệu) vẫn
        // báo ở trên.
        startCloudSync(
          targetUserId,
          targetHomeId,
          undefined,
          isCollaborator ? COLLABORATOR_WRITE_TABLES : undefined
        );
      } finally {
        // QUAN TRỌNG: luôn tắt cờ "đang đồng bộ" dù thành công, thất bại hay
        // thoát sớm — AppShell đang chờ đúng tín hiệu này để biết lúc nào
        // được phép kết luận "chưa có dữ liệu → vào Onboarding" một cách
        // đáng tin cậy, thay vì đoán mò theo thời gian.
        setSyncing(false);
      }
    })();
  }, [
    user,
    activeAs,
    localHomeId,
    lastActiveHomeId,
    loadRemoteState,
    resetDemo,
    setLastActiveHomeId,
    setSyncing,
  ]);

  return null;
}
