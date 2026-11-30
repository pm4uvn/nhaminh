import { getSupabaseClient } from "./supabase-client";

/**
 * Bucket Supabase Storage lưu ảnh/file thật (thay vì nhét base64 thẳng vào
 * cột text của Postgres — làm database phình rất nhanh khi chụp nhiều ảnh).
 * Phải tự tạo bucket này trên Supabase Dashboard (Storage > New bucket,
 * đặt tên đúng "photos") hoặc chạy phần SQL tương ứng trong schema.sql.
 */
const BUCKET = "photos";

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,([\s\S]*)$/);
  if (!match) return null;
  const [, mime, base64] = match;
  const ext = mime.split("/")[1]?.split("+")[0]?.replace(/[^a-z0-9]/gi, "") || "bin";
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { blob: new Blob([bytes], { type: mime }), ext };
  } catch {
    return null;
  }
}

/**
 * Nếu `value` đang là data URL (base64), tải lên Storage và trả về link
 * công khai thay thế. Nếu đã là URL thật (đã tải trước đó) hoặc rỗng, trả
 * nguyên — tránh tải lại ảnh không đổi mỗi lần tự động lưu. Lỗi tải lên
 * (mất mạng, bucket chưa tạo...) không được chặn việc lưu dữ liệu khác —
 * trả lại chính base64 cũ, lần đồng bộ kế tiếp sẽ thử lại.
 *
 * Đường dẫn file LUÔN bắt đầu bằng `ownerUserId` (không phải homeId) — vì
 * policy RLS của Supabase Storage so khớp trực tiếp đoạn đầu đường dẫn với
 * auth.uid() của người tải lên, KHÔNG dùng subquery sang bảng "homes" (đã
 * gặp lỗi "new row violates row-level security policy" vì subquery sang
 * bảng khác trong policy Storage không ổn định, nhất là khi dùng
 * upsert:true — lỗi đã biết của Supabase).
 */
export async function uploadPhotoIfNeeded(
  ownerUserId: string,
  homeId: string,
  path: string,
  value: string | null | undefined
): Promise<string | null | undefined> {
  if (!value || !value.startsWith("data:")) return value;
  const supabase = getSupabaseClient();
  if (!supabase) return value;

  const converted = dataUrlToBlob(value);
  if (!converted) return value;
  const fullPath = `${ownerUserId}/${homeId}/${path}.${converted.ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(fullPath, converted.blob, { contentType: converted.blob.type, upsert: true });
  if (error) {
    console.error(
      `[photo-storage] tải ảnh lên bucket "${BUCKET}" thất bại (path=${fullPath}) — kiểm tra đã tạo bucket + chạy phần Storage trong supabase/schema.sql chưa:`,
      error.message
    );
    return value;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fullPath);
  return data.publicUrl;
}
