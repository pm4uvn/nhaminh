import { reverseGeocode } from "./weather";
import { useAppStore } from "./store";
import { useWatermarkSettingsStore } from "./watermark-settings-store";

const APP_LABEL = "Nhà Mình";
const BRAND_GREEN = "#286F65";
const ACCENT_GREEN = "#10B981";
const GEOLOCATION_TIMEOUT_MS = 6000;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatStamp(date: Date): { time: string; dateLabel: string } {
  const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  const dateLabel = `${days[date.getDay()]}, ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
  return { time, dateLabel };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được ảnh"));
    img.src = src;
  });
}

// Vùng chỉ chứa phần BIỂU TƯỢNG (không gồm chữ "NHÀ MÌNH") trong file
// logo/logo_01.png gốc (1536x1024) — đo thủ công từ ảnh gốc. Cache lại
// promise load ảnh để không phải tải lại mỗi lần đóng dấu 1 ảnh mới.
const BRAND_ICON_SRC = "/logo-nhaminh.png";
const BRAND_ICON_CROP = { sx: 190, sy: 130, sw: 1150, sh: 540 };
let brandIconPromise: Promise<HTMLImageElement | null> | null = null;

function getBrandIconImage(): Promise<HTMLImageElement | null> {
  if (!brandIconPromise) {
    brandIconPromise = loadImage(BRAND_ICON_SRC).catch(() => null);
  }
  return brandIconPromise;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
  }
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  roundRectPath(ctx, x, y, width, height, radius);
  ctx.fill();
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

/**
 * Ngắt dòng theo từ, tối đa `maxLines` dòng — dòng cuối bị cắt kèm "…" nếu
 * còn dư chữ. QUAN TRỌNG: khi vừa đủ `maxLines` dòng mà vẫn còn từ chưa xếp
 * hết, phải DỪNG LẠI NGAY (không tiếp tục gom thêm dòng rồi cắt bỏ ở cuối)
 * — nếu không, phần chữ dư bị bỏ luôn mà không có dấu "…" (sai với đúng mô
 * tả của hàm này), từng xảy ra với maxLines=1 (ảnh chụp ngang).
 */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  let i = 0;

  while (i < words.length) {
    const word = words[i];
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = "";
      if (lines.length === maxLines) break; // đủ dòng rồi — dừng NGAY, chưa tiêu thụ `word` (còn lại cho phần "dư")
      current = word;
      i++;
    } else {
      current = next;
      i++;
    }
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
    current = "";
  }

  const hasLeftover = i < words.length || current.length > 0;
  if (hasLeftover) {
    const rest = [current, ...words.slice(i)].filter(Boolean).join(" ");
    const lastIndex = Math.max(lines.length - 1, 0);
    const base = lines[lastIndex] ?? "";
    lines[lastIndex] = truncate(ctx, base ? `${base} ${rest}` : rest, maxWidth);
  }

  return lines.slice(0, maxLines);
}

/**
 * Icon vector đơn giản vẽ thẳng bằng canvas path (không cần tải thêm asset
 * icon font/SVG nào) — đủ để phân biệt từng loại thông tin trong watermark.
 * (cx, cy) là tâm icon, `size` là chiều cao/rộng khung icon.
 */
type IconKind = "house" | "calendar" | "pin" | "layers" | "info" | "flag" | "shield";

function drawIcon(
  ctx: CanvasRenderingContext2D,
  kind: IconKind,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  const half = size / 2;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(size * 0.11, 1);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (kind) {
    case "house": {
      ctx.beginPath();
      ctx.moveTo(cx - half, cy + half * 0.2);
      ctx.lineTo(cx, cy - half);
      ctx.lineTo(cx + half, cy + half * 0.2);
      ctx.stroke();
      ctx.beginPath();
      roundRectPath(ctx, cx - half * 0.7, cy - half * 0.05, half * 1.4, half * 1.05, size * 0.06);
      ctx.stroke();
      ctx.beginPath();
      roundRectPath(ctx, cx - half * 0.2, cy + half * 0.25, half * 0.4, half * 0.75, size * 0.04);
      ctx.fill();
      break;
    }
    case "calendar": {
      const w = size, h = size * 0.88;
      const x = cx - w / 2;
      const y = cy - h / 2 + size * 0.06;
      ctx.beginPath();
      roundRectPath(ctx, x, y, w, h, size * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.36);
      ctx.lineTo(x + w, y + h * 0.36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w * 0.28, y - size * 0.1);
      ctx.lineTo(x + w * 0.28, y + size * 0.14);
      ctx.moveTo(x + w * 0.72, y - size * 0.1);
      ctx.lineTo(x + w * 0.72, y + size * 0.14);
      ctx.stroke();
      break;
    }
    case "pin": {
      const r = half * 0.62;
      ctx.beginPath();
      ctx.arc(cx, cy - half * 0.22, r, 0, Math.PI * 2);
      ctx.moveTo(cx, cy + half);
      ctx.lineTo(cx - r * 0.78, cy - half * 0.22 + r * 0.55);
      ctx.lineTo(cx + r * 0.78, cy - half * 0.22 + r * 0.55);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - half * 0.22, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "layers": {
      const w = size * 0.95;
      [-1, 1].forEach((dir, i) => {
        void dir;
        ctx.beginPath();
        const yOff = (i - 0.5) * size * 0.34;
        ctx.moveTo(cx, cy + yOff - half * 0.34);
        ctx.lineTo(cx + w / 2, cy + yOff);
        ctx.lineTo(cx, cy + yOff + half * 0.34);
        ctx.lineTo(cx - w / 2, cy + yOff);
        ctx.closePath();
        ctx.stroke();
      });
      break;
    }
    case "info": {
      ctx.beginPath();
      ctx.arc(cx, cy, half * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - half * 0.38, size * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy - half * 0.08);
      ctx.lineTo(cx, cy + half * 0.5);
      ctx.stroke();
      break;
    }
    case "flag": {
      ctx.beginPath();
      ctx.moveTo(cx - half * 0.6, cy - half);
      ctx.lineTo(cx - half * 0.6, cy + half);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - half * 0.6, cy - half * 0.85);
      ctx.lineTo(cx + half * 0.8, cy - half * 0.45);
      ctx.lineTo(cx - half * 0.6, cy - half * 0.05);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "shield": {
      ctx.beginPath();
      ctx.moveTo(cx, cy - half);
      ctx.lineTo(cx + half * 0.85, cy - half * 0.55);
      ctx.lineTo(cx + half * 0.85, cy + half * 0.15);
      ctx.quadraticCurveTo(cx + half * 0.85, cy + half * 0.75, cx, cy + half);
      ctx.quadraticCurveTo(cx - half * 0.85, cy + half * 0.75, cx - half * 0.85, cy + half * 0.15);
      ctx.lineTo(cx - half * 0.85, cy - half * 0.55);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - half * 0.35, cy);
      ctx.lineTo(cx - half * 0.05, cy + half * 0.3);
      ctx.lineTo(cx + half * 0.45, cy - half * 0.3);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

/** Icon phù hợp theo nhãn dòng phụ (vd "Phòng: ..." -> icon layers). Không
 * khớp nhãn nào thì rơi về "info" — luôn có icon, không để trống khó nhìn. */
function iconForExtraLine(line: string): IconKind {
  const label = line.split(":")[0]?.trim().toLowerCase() ?? "";
  if (label.includes("phòng")) return "layers";
  if (label.includes("giai đoạn") || label.includes("mốc")) return "flag";
  return "info";
}

export interface CapturedLocation {
  /** Địa chỉ dạng chữ (reverse-geocode) — có thể vắng nếu geocode thất bại dù vẫn có toạ độ. */
  label?: string;
  lat: number;
  lng: number;
}

/**
 * Lấy vị trí hiện tại lúc chụp ảnh, dùng để đóng dấu địa chỉ/toạ độ lên ảnh
 * (như cách các app "chấm công bằng ảnh" làm). Best-effort: trả về undefined
 * nếu người dùng từ chối quyền, thiết bị không hỗ trợ, hoặc quá thời gian
 * chờ — không được để lỗi vị trí chặn việc thêm ảnh.
 */
export async function getCurrentLocation(): Promise<CapturedLocation | undefined> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return undefined;

  const position = await new Promise<GeolocationPosition | null>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      () => resolve(null),
      { timeout: GEOLOCATION_TIMEOUT_MS, maximumAge: 60_000 }
    );
  });
  if (!position) return undefined;

  const { latitude: lat, longitude: lng } = position.coords;
  const label = await reverseGeocode(lat, lng);
  return { label, lat, lng };
}

export interface WatermarkOptions {
  locationLabel?: string;
  /** Toạ độ GPS thật lúc chụp — chỉ hiển thị khi công tắc "Gắn toạ độ GPS"
   * đang bật (xem watermark-settings-store.ts) VÀ chỉ khi có thật (không bao
   * giờ tự bịa toạ độ nếu trình duyệt/thiết bị không cấp được quyền vị trí). */
  coords?: { lat: number; lng: number };
  /** Các dòng phụ thêm vào khối watermark, vd "Phòng: ...", "Mô tả: ...". */
  extraLines?: string[];
  /** Thời điểm chụp — truyền vào khi đóng dấu lại ảnh đã chụp trước đó (vd
   * người dùng điền thêm mô tả/chọn phòng sau khi đã chụp ảnh), để giờ hiển
   * thị là giờ CHỤP THẬT chứ không đổi thành giờ lúc đóng dấu lại. Mặc định
   * là thời điểm gọi hàm. */
  capturedAt?: Date;
}

/**
 * Đóng dấu thời gian, vị trí và các thông tin phụ (phòng, mô tả...) lên ảnh
 * ngay trên canvas phía trình duyệt — không gửi ảnh ra ngoài. Tăng độ tin
 * cậy cho ảnh nhật ký/bằng chứng thi công, tương tự các app "Timemark". Nếu
 * xử lý lỗi (ảnh hỏng, canvas không khả dụng...), trả về đúng ảnh gốc để
 * không chặn người dùng thêm ảnh.
 *
 * Mọi thông tin đều lấy từ dữ liệu thật tại thời điểm gọi (store, options
 * truyền vào) — không có giá trị mẫu/giả lập nào trong logic này. Chỉ ghi
 * nhận "đã đóng dấu bởi app", KHÔNG khẳng định vị trí đã được xác thực hay
 * dấu thời gian chống giả mạo (xem dòng chân trang).
 */
export async function applyWatermark(
  dataUrl: string,
  options: WatermarkOptions = {}
): Promise<string> {
  const { locationLabel, coords, capturedAt = new Date() } = options;
  // Đọc trực tiếp từ store (không qua props) để MỌI nơi gọi applyWatermark
  // (nhật ký, bằng chứng...) tự có tên ngôi nhà/chế độ hiện tại mà không
  // phải tự truyền vào từng nơi — nhất quán và không sợ quên 1 chỗ nào đó.
  const { preset, includeGps } = useWatermarkSettingsStore.getState();
  const homeNameRaw = useAppStore.getState().homeProfile?.name;

  // "minimal" chỉ giữ logo/giờ/ngày — bỏ hết thông tin định danh/ngữ cảnh,
  // kể cả GPS dù công tắc đang bật. Toạ độ chỉ thêm khi công tắc GPS bật VÀ
  // thật sự có (không bao giờ tự bịa) — độc lập với preset ở các mức còn lại.
  const homeName = preset === "minimal" ? undefined : homeNameRaw;
  const effectiveLocationLabel = preset === "minimal" ? undefined : locationLabel;
  const extraLines =
    preset === "minimal" ? [] : (options.extraLines ?? []).filter((l) => l.trim().length > 0);
  if (preset !== "minimal" && includeGps && coords) {
    extraLines.push(`GPS: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
  }
  const brandIcon = await getBrandIconImage();

  try {
    const img = await loadImage(dataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx || canvas.width === 0 || canvas.height === 0) return dataUrl;

    ctx.drawImage(img, 0, 0);

    // Co giãn theo chiều rộng ảnh (lấy mốc 1080px) để chữ/icon không quá
    // to/nhỏ bất thường giữa ảnh chụp camera (độ phân giải cao) và ảnh chọn
    // từ thư viện (có thể đã bị nén nhỏ).
    const scale = canvas.width / 1080;
    const pad = 22 * scale;
    const lineGap = 8 * scale;
    const iconGap = 8 * scale;
    const { time, dateLabel } = formatStamp(capturedAt);
    const maxTextWidth = canvas.width - pad * 2;
    const landscape = canvas.width > canvas.height * 1.2;

    // --- Đo trước để tính chiều cao khối nền (gradient) chính xác theo nội
    // dung thực tế, thay vì áng chừng theo tỉ lệ cố định — tránh chữ bị
    // tràn ra ngoài gradient hoặc gradient thừa quá nhiều so với nội dung. ---
    const badgeFontSize = (landscape ? 15 : 17) * scale;
    const timeFontSize = (landscape ? 20 : 25) * scale;
    const dateFontSize = (landscape ? 15 : 18) * scale;
    const nameFontSize = (landscape ? 19 : 23) * scale;
    const addressFontSize = (landscape ? 14 : 16) * scale;
    const metaFontSize = (landscape ? 14 : 16) * scale;
    const footerFontSize = 12.5 * scale;
    const iconSize = 16 * scale;

    ctx.font = `400 ${addressFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
    const addressIndent = iconSize + iconGap;
    const addressLines = effectiveLocationLabel
      ? wrapLines(ctx, effectiveLocationLabel, maxTextWidth - addressIndent, landscape ? 1 : 2)
      : [];

    const rowLineHeight = (landscape ? 24 : 28) * scale;
    const metaContainerPadY = 10 * scale;
    const metaRowCount = Math.ceil(extraLines.length / 2);
    const metaContainerHeight =
      extraLines.length > 0 ? metaContainerPadY * 2 + metaRowCount * rowLineHeight : 0;

    const badgeRowHeight = Math.max(timeFontSize, badgeFontSize) + 14 * scale;
    const dateRowHeight = dateFontSize + 10 * scale;
    const nameRowHeight = homeName ? nameFontSize + 12 * scale : 0;
    const addressRowHeight = addressLines.length > 0 ? addressLines.length * (addressFontSize + 6 * scale) + 6 * scale : 0;
    const footerRowHeight = footerFontSize + 18 * scale;

    const blockHeight =
      pad * 0.9 +
      badgeRowHeight +
      lineGap +
      dateRowHeight +
      (nameRowHeight > 0 ? lineGap + nameRowHeight : 0) +
      (addressRowHeight > 0 ? lineGap + addressRowHeight : 0) +
      (metaContainerHeight > 0 ? lineGap * 1.5 + metaContainerHeight : 0) +
      lineGap + footerRowHeight +
      pad * 0.5;

    // Gradient tối dần từ trong suốt (giữ ảnh thi công nhìn rõ) tới ~68% đen
    // sát đáy — chiều cao LUÔN bám theo nội dung thực tế (blockHeight), vì
    // ép về 1 tỉ lệ cố định có thể khiến chữ tràn lên vùng ảnh còn sáng,
    // không đọc được, khi có nhiều dòng (tên nhà + địa chỉ dài + nhiều mục).
    const gradTop = Math.max(canvas.height - blockHeight, 0);
    const gradient = ctx.createLinearGradient(0, gradTop, 0, canvas.height);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, gradTop, canvas.width, canvas.height - gradTop);

    ctx.textBaseline = "middle";
    let y = canvas.height - blockHeight + pad * 0.9 + badgeRowHeight / 2;

    // --- Hàng 1: badge thương hiệu (logo thật + tên) | giờ ---
    ctx.font = `700 ${badgeFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
    const badgeTextWidth = ctx.measureText(APP_LABEL).width;
    const badgePaddingX = 12 * scale;
    const badgeHeight = badgeRowHeight * 0.78;
    // Logo thật (logo_01.png, chỉ phần biểu tượng) không phải hình vuông —
    // giữ đúng tỉ lệ gốc thay vì ép vuông làm méo hình.
    const brandIconAspect = brandIcon ? BRAND_ICON_CROP.sw / BRAND_ICON_CROP.sh : 1;
    const badgeIconHeight = badgeHeight * 0.74;
    const badgeIconWidth = badgeIconHeight * brandIconAspect;
    const badgeWidth = badgeIconWidth + iconGap + badgeTextWidth + badgePaddingX * 2;
    ctx.fillStyle = BRAND_GREEN;
    fillRoundRect(ctx, pad, y - badgeHeight / 2, badgeWidth, badgeHeight, badgeHeight / 2);
    if (brandIcon) {
      ctx.drawImage(
        brandIcon,
        BRAND_ICON_CROP.sx,
        BRAND_ICON_CROP.sy,
        BRAND_ICON_CROP.sw,
        BRAND_ICON_CROP.sh,
        pad + badgePaddingX,
        y - badgeIconHeight / 2,
        badgeIconWidth,
        badgeIconHeight
      );
    } else {
      // Ảnh logo lỗi/chưa tải được — vẫn phải có icon, dùng icon nhà vector dự phòng.
      drawIcon(ctx, "house", pad + badgePaddingX + badgeIconWidth / 2, y, badgeIconHeight, "#ffffff");
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillText(APP_LABEL, pad + badgePaddingX + badgeIconWidth + iconGap, y);

    // Dấu gạch phân cách | giờ
    const dividerX = pad + badgeWidth + 14 * scale;
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(dividerX, y - badgeHeight * 0.4);
    ctx.lineTo(dividerX, y + badgeHeight * 0.4);
    ctx.stroke();

    ctx.font = `700 ${timeFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(time, dividerX + 14 * scale, y);

    // --- Hàng 2: icon lịch + ngày ---
    y += badgeRowHeight / 2 + lineGap + dateRowHeight / 2;
    drawIcon(ctx, "calendar", pad + iconSize / 2, y, iconSize, "rgba(255,255,255,0.85)");
    ctx.font = `600 ${dateFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(truncate(ctx, dateLabel, maxTextWidth - addressIndent), pad + addressIndent, y);

    // --- Hàng 3: thanh nhấn xanh + tên công trình (thông tin nổi bật nhất) ---
    if (nameRowHeight > 0 && homeName) {
      y += dateRowHeight / 2 + lineGap + nameRowHeight / 2;
      const barHeight = nameFontSize * 0.85;
      ctx.fillStyle = ACCENT_GREEN;
      fillRoundRect(ctx, pad, y - barHeight / 2, 4 * scale, barHeight, 2 * scale);
      ctx.font = `700 ${nameFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(truncate(ctx, homeName, maxTextWidth - addressIndent), pad + addressIndent, y);
    }

    // --- Hàng 4: icon ghim + địa chỉ (tối đa 2 dòng) ---
    if (addressLines.length > 0) {
      y += (nameRowHeight > 0 ? nameRowHeight / 2 : dateRowHeight / 2) + lineGap;
      const lineStep = addressFontSize + 6 * scale;
      drawIcon(ctx, "pin", pad + iconSize / 2, y + lineStep / 2, iconSize, "rgba(255,255,255,0.85)");
      ctx.font = `400 ${addressFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      addressLines.forEach((line, i) => {
        ctx.fillText(line, pad + addressIndent, y + lineStep / 2 + i * lineStep);
      });
      y += addressRowHeight - lineStep / 2;
    }

    // --- Hàng 5: khối thông tin thi công (nền bo tròn mờ, lưới 2 cột) ---
    if (extraLines.length > 0) {
      y += lineGap * 1.5 + metaContainerHeight / 2;
      const containerY = y - metaContainerHeight / 2;
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      fillRoundRect(ctx, pad, containerY, canvas.width - pad * 2, metaContainerHeight, 12 * scale);

      const colGap = 16 * scale;
      const colWidth = (canvas.width - pad * 2 - pad - colGap) / 2;
      const leftX = pad + pad / 2;
      const rightX = leftX + colWidth + colGap;
      const dividerTopY = containerY + metaContainerPadY;
      const dividerBottomY = containerY + metaContainerHeight - metaContainerPadY;

      ctx.font = `400 ${metaFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
      extraLines.forEach((line, i) => {
        const row = Math.floor(i / 2);
        const isLeft = i % 2 === 0;
        const rowY = containerY + metaContainerPadY + row * rowLineHeight + rowLineHeight / 2;
        const colX = isLeft ? leftX : rightX;
        drawIcon(ctx, iconForExtraLine(line), colX + iconSize / 2, rowY, iconSize * 0.92, "rgba(255,255,255,0.8)");
        const [label, ...rest] = line.split(":");
        const value = rest.join(":").trim();
        const textX = colX + iconSize + iconGap * 0.7;
        const availWidth = colWidth - iconSize - iconGap * 0.7;
        if (value) {
          ctx.font = `700 ${metaFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
          const labelText = `${label}: `;
          ctx.fillStyle = "#ffffff";
          ctx.fillText(labelText, textX, rowY);
          const labelWidth = ctx.measureText(labelText).width;
          ctx.font = `400 ${metaFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.fillText(truncate(ctx, value, availWidth - labelWidth), textX + labelWidth, rowY);
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.fillText(truncate(ctx, line, availWidth), textX, rowY);
        }
      });

      // Vạch chia dọc giữa 2 cột (chỉ vẽ khi có ít nhất 1 dòng ở cột phải).
      if (extraLines.length > 1) {
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1 * scale;
        ctx.beginPath();
        ctx.moveTo(leftX + colWidth + colGap / 2, dividerTopY);
        ctx.lineTo(leftX + colWidth + colGap / 2, dividerBottomY);
        ctx.stroke();
      }

      y = containerY + metaContainerHeight;
    }

    // --- Chân trang: chỉ ghi nhận "đã đóng dấu bởi app", không khẳng định
    // xác thực vị trí/chống giả mạo. ---
    y += lineGap + footerRowHeight / 2;
    drawIcon(ctx, "shield", pad + iconSize * 0.4, y, iconSize * 0.8, "rgba(255,255,255,0.6)");
    ctx.font = `400 ${footerFontSize}px "Be Vietnam Pro", Inter, system-ui, sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillText(
      `Ghi nhận thời gian${effectiveLocationLabel ? " & vị trí" : ""} bởi ${APP_LABEL}`,
      pad + addressIndent,
      y
    );

    return canvas.toDataURL("image/jpeg", 0.9);
  } catch {
    return dataUrl;
  }
}
