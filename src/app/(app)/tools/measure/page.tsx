"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Camera, CircleCheck, LogOut, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import {
  formatCentimeters,
  formatMeters,
  parseManualLength,
  type LengthUnit,
  type PairClassification,
} from "@/lib/measure";
import type {
  ArMeasureController,
  ArMeasureState,
  ArTrackingStatus,
} from "@/lib/ar-measure/ar-runtime";
import { cn } from "@/lib/utils";

type Capability =
  | { state: "checking" }
  | { state: "supported" }
  | { state: "unsupported"; reason: string };

interface MeasureResult {
  id: number;
  meters: number;
  source: "ar" | "manual";
  classification?: PairClassification;
}

const VERIFY_TEXT: Record<PairClassification, string> = {
  "same-wall": "2 điểm cùng nằm trên 1 mặt đứng",
  "not-vertical": "Có điểm rơi vào sàn/bề mặt nằm ngang — chưa xác minh cùng 1 vách",
  "different-surface": "2 điểm có vẻ nằm trên 2 bề mặt khác nhau — chưa xác minh cùng 1 vách",
};

const RULER_NOTE = "Kiểm tra lại bằng thước trước khi đặt gia công";

async function detectCapability(): Promise<Capability> {
  if (!window.isSecureContext) {
    return { state: "unsupported", reason: "Camera AR chỉ hoạt động khi mở trang qua HTTPS." };
  }
  const xr = navigator.xr;
  if (!xr) {
    return {
      state: "unsupported",
      reason: "Trình duyệt này chưa hỗ trợ đo bằng camera AR (thường gặp trên iPhone/Safari và máy tính).",
    };
  }
  try {
    const supported = await xr.isSessionSupported("immersive-ar");
    return supported
      ? { state: "supported" }
      : {
          state: "unsupported",
          reason: "Thiết bị hoặc trình duyệt này không mở được phiên AR (cần Chrome trên Android có ARCore).",
        };
  } catch {
    return { state: "unsupported", reason: "Không kiểm tra được khả năng AR của trình duyệt này." };
  }
}

function sessionErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  let message: string;
  if (name === "NotSupportedError") {
    // Hit-test chỉ là tuỳ chọn khi mở phiên (xem startAr) — lỗi này nghĩa là
    // chính phiên AR không mở được, không phải do thiếu hit-test.
    message =
      "Thiết bị/trình duyệt không mở được phiên AR. Hãy mở trang bằng tab Chrome (không qua icon ngoài màn hình chính), cài hoặc cập nhật \"Google Play Services for AR\", và kiểm tra máy có hỗ trợ ARCore.";
  } else if (name === "NotAllowedError" || name === "SecurityError") {
    message = "Chưa được cấp quyền camera/AR. Cho phép quyền camera rồi thử lại.";
  } else if (name === "InvalidStateError") {
    message = "Đang có một phiên AR khác mở — đóng phiên đó rồi thử lại.";
  } else {
    message = "Không mở được camera AR. Thử lại.";
  }
  // Kèm mã lỗi gốc để chẩn đoán khi báo lỗi lại.
  const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  return `${message} Bạn vẫn có thể nhập số đo thủ công. (${detail})`;
}

function instructionText(status: ArTrackingStatus, measure: ArMeasureState, missedTap: boolean): string | null {
  if (measure.pointCount === 2) return null;
  if (missedTap) return "Chưa có bề mặt tại điểm ngắm — lia chậm rồi chạm lại";
  if (measure.pointCount === 1) return "Đặt điểm thứ hai trên cùng vách";
  if (status === "no-surface") return "Chưa nhận diện được bề mặt — thử lia chậm hoặc đổi góc";
  if (status === "ready") return "Chạm màn hình để đặt điểm A";
  return "Hướng camera vào vách và di chuyển chậm để nhận diện bề mặt";
}

export default function MeasureToolPage() {
  const [capability, setCapability] = useState<Capability>({ state: "checking" });
  const [phase, setPhase] = useState<"idle" | "starting" | "running">("idle");
  const [arError, setArError] = useState<string | null>(null);
  const [overlayActive, setOverlayActive] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState<ArTrackingStatus>("searching");
  const [liveMeasure, setLiveMeasure] = useState<ArMeasureState>({ pointCount: 0 });
  const [missedTap, setMissedTap] = useState(false);

  const [results, setResults] = useState<MeasureResult[]>([]);
  const [manualValue, setManualValue] = useState("");
  const [manualUnit, setManualUnit] = useState<LengthUnit>("cm");
  const [manualError, setManualError] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<XRSession | null>(null);
  const controllerRef = useRef<ArMeasureController | null>(null);
  const missTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextIdRef = useRef(1);

  useEffect(() => {
    let cancelled = false;
    detectCapability().then((result) => {
      if (!cancelled) setCapability(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Bấm nút trên overlay không được tính là "chạm để đặt điểm" trong phiên AR.
  // Gắn vào root overlay (luôn có trong DOM) — thanh nút chỉ render khi phiên
  // đang chạy nên không gắn trực tiếp lúc mount được.
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const prevent = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("button")) e.preventDefault();
    };
    el.addEventListener("beforexrselect", prevent);
    return () => el.removeEventListener("beforexrselect", prevent);
  }, []);

  // Rời trang khi phiên còn chạy → đóng phiên để giải phóng camera/WebGL.
  useEffect(() => {
    return () => {
      clearTimeout(missTimerRef.current);
      if (controllerRef.current) controllerRef.current.end();
      else sessionRef.current?.end().catch(() => {});
    };
  }, []);

  const addResult = (result: Omit<MeasureResult, "id">) => {
    const id = nextIdRef.current++;
    setResults((prev) => [{ id, ...result }, ...prev]);
  };

  const startAr = async () => {
    const xr = navigator.xr;
    const overlayRoot = overlayRef.current;
    if (!xr || !overlayRoot || phase !== "idle") return;

    setArError(null);
    setPhase("starting");
    // Hiện root overlay NGAY (đồng bộ) trước khi gọi requestSession — trình
    // duyệt sẽ phủ phần tử này lên camera nếu cấp được dom-overlay.
    overlayRoot.style.display = "block";
    const runtimePromise = import("@/lib/ar-measure/ar-runtime");

    let session: XRSession;
    try {
      // Gọi ngay trong handler bấm nút (chưa có await nào trước đó) để giữ
      // user gesture — trình duyệt bắt buộc điều này mới cho mở phiên AR.
      // hit-test để ở optional (không bắt buộc): nếu bắt buộc mà trình duyệt
      // từ chối thì chỉ nhận về 1 NotSupportedError chung chung, không biết
      // do thiếu hit-test hay do máy không chạy được AR. Kiểm tra lại ngay
      // sau khi mở phiên (enabledFeatures) để báo đúng nguyên nhân.
      try {
        session = await xr.requestSession("immersive-ar", {
          optionalFeatures: ["hit-test", "dom-overlay"],
          domOverlay: { root: overlayRoot },
        });
      } catch (firstErr) {
        // Một số bản Chrome từ chối cả phiên khi kèm cấu hình DOM overlay —
        // thử lại đúng 1 lần không có overlay (vẫn còn trong khoảng thời gian
        // user gesture); khi đó runtime tự dùng HUD vẽ trong cảnh 3D.
        if (!(firstErr instanceof DOMException && firstErr.name === "NotSupportedError")) throw firstErr;
        session = await xr.requestSession("immersive-ar", { optionalFeatures: ["hit-test"] });
      }
    } catch (err) {
      overlayRoot.style.display = "";
      setPhase("idle");
      setArError(sessionErrorMessage(err));
      return;
    }

    let sessionEnded = false;
    const handleEnd = () => {
      if (sessionEnded) return;
      sessionEnded = true;
      sessionRef.current = null;
      controllerRef.current = null;
      overlayRoot.style.display = "";
      clearTimeout(missTimerRef.current);
      setMissedTap(false);
      setPhase("idle");
    };
    session.addEventListener("end", handleEnd);

    // enabledFeatures không phải trình duyệt nào cũng có — thiếu thì để
    // ar-runtime tự phát hiện khi gọi requestHitTestSource.
    const enabled = session.enabledFeatures;
    if (enabled && !enabled.includes("hit-test")) {
      setArError(
        "Trình duyệt mở được AR nhưng không cấp tính năng dò bề mặt (hit-test) — cập nhật Chrome rồi thử lại, hoặc nhập số đo thủ công."
      );
      session.end().catch(handleEnd);
      return;
    }

    sessionRef.current = session;
    const hasOverlay = Boolean(session.domOverlayState);
    setOverlayActive(hasOverlay);
    setTrackingStatus("searching");
    setLiveMeasure({ pointCount: 0 });
    setMissedTap(false);
    setPhase("running");

    let runtime: typeof import("@/lib/ar-measure/ar-runtime");
    try {
      runtime = await runtimePromise;
    } catch {
      setArError("Không tải được bộ dựng cảnh AR — kiểm tra kết nối mạng rồi thử lại.");
      session.end().catch(handleEnd);
      return;
    }
    if (sessionEnded) return;

    controllerRef.current = await runtime.startArMeasure(
      session,
      {
        onStatus: setTrackingStatus,
        onMeasure: (state) => {
          setLiveMeasure(state);
          if (state.pointCount === 2 && state.distanceMeters !== undefined) {
            addResult({ meters: state.distanceMeters, source: "ar", classification: state.classification });
          }
        },
        onMissedTap: () => {
          setMissedTap(true);
          clearTimeout(missTimerRef.current);
          missTimerRef.current = setTimeout(() => setMissedTap(false), 1500);
        },
        onError: setArError,
        onEnd: handleEnd,
      },
      { overlayActive: hasOverlay }
    );
  };

  const exitAr = () => {
    if (controllerRef.current) controllerRef.current.end();
    else sessionRef.current?.end().catch(() => {});
  };

  const saveManual = () => {
    const parsed = parseManualLength(manualValue, manualUnit);
    if (!parsed.ok) {
      setManualError(parsed.error);
      return;
    }
    setManualError(null);
    setManualValue("");
    addResult({ meters: parsed.meters, source: "manual" });
  };

  const instruction = instructionText(trackingStatus, liveMeasure, missedTap);
  const latest = results[0];

  return (
    <div className="pb-6">
      <PageHeader title="Đo nhanh bằng camera" onBack />

      <div className="px-5 space-y-5">
        <Card className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
              <Camera size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[15px]">Đo bằng camera AR</p>
              <p className="text-xs text-text-secondary leading-relaxed">
                Hướng camera vào vách, đặt 2 điểm để xem khoảng cách ước tính — vd đo ngang một
                mảng tường hoặc chiều cao tới mép cửa.
              </p>
            </div>
          </div>

          {capability.state === "unsupported" && (
            <p className="text-sm text-text-secondary bg-surface-2 rounded-xl px-3 py-2.5">
              {capability.reason} Bạn vẫn có thể nhập số đo thủ công bên dưới.
            </p>
          )}
          {arError && (
            <p role="alert" className="text-sm text-danger bg-danger/10 rounded-xl px-3 py-2.5">
              {arError}
            </p>
          )}

          <Button
            size="lg"
            className="w-full"
            disabled={capability.state !== "supported" || phase !== "idle"}
            onClick={startAr}
          >
            <Camera size={18} />
            {capability.state === "checking"
              ? "Đang kiểm tra thiết bị..."
              : phase === "starting"
                ? "Đang mở camera..."
                : "Mở camera để đo"}
          </Button>
        </Card>

        <Card className="p-4 space-y-3">
          <p className="font-semibold text-[15px]">Nhập số đo thủ công</p>
          <div>
            <FieldLabel>Số đo</FieldLabel>
            <div className="flex gap-2">
              <Input
                inputMode="decimal"
                placeholder={manualUnit === "cm" ? "Vd: 235 hoặc 85,5" : "Vd: 2,35"}
                value={manualValue}
                onChange={(e) => {
                  setManualValue(e.target.value);
                  if (manualError) setManualError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && saveManual()}
                aria-invalid={!!manualError}
                className="flex-1 min-w-0"
              />
              <div className="flex shrink-0 rounded-2xl bg-surface-2 p-1" role="group" aria-label="Đơn vị">
                {(["cm", "m"] as LengthUnit[]).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setManualUnit(unit)}
                    aria-pressed={manualUnit === unit}
                    className={cn(
                      "h-10 min-w-11 px-3 rounded-xl text-sm font-medium transition-colors",
                      manualUnit === unit ? "bg-primary text-white" : "text-text-secondary"
                    )}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
            {manualError && <p className="text-xs text-danger mt-1.5">{manualError}</p>}
          </div>
          <Button variant="outline" size="lg" className="w-full" onClick={saveManual}>
            Lưu số đo
          </Button>
        </Card>

        {latest && (
          <Card className="p-4">
            <p className="text-xs text-text-secondary mb-1">
              {latest.source === "ar" ? "Số đo ước tính" : "Số đo nhập tay"}
            </p>
            <p className="text-3xl font-bold tabular-nums">
              {latest.source === "ar" ? "≈ " : ""}
              {formatMeters(latest.meters)}
            </p>
            <p className="text-sm text-text-secondary tabular-nums">{formatCentimeters(latest.meters)}</p>
            {latest.source === "ar" && latest.classification && (
              <VerifyLine classification={latest.classification} className="mt-2" />
            )}
            {latest.source === "ar" && <p className="text-xs text-text-secondary mt-2">{RULER_NOTE}</p>}
          </Card>
        )}

        {results.length > 1 && (
          <Card className="overflow-hidden">
            <p className="text-sm font-semibold px-4 pt-4 pb-2">Kết quả trong phiên</p>
            <div className="divide-y divide-border">
              {results.slice(1).map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs text-text-secondary">
                    {r.source === "ar" ? "Số đo ước tính" : "Số đo nhập tay"}
                  </span>
                  <span className="text-sm font-medium tabular-nums">
                    {r.source === "ar" ? "≈ " : ""}
                    {formatMeters(r.meters)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-text-secondary px-4 py-3 border-t border-border">
              Kết quả chỉ giữ trong lần mở trang này, không được lưu lại.
            </p>
          </Card>
        )}
      </div>

      {/* Lớp phủ DOM trong phiên AR — luôn có trong DOM (ẩn bằng class), chỉ
          hiện khi startAr() đặt style.display trước lúc mở phiên. */}
      <div ref={overlayRef} className="hidden fixed inset-0 z-[200] text-white">
        {phase === "running" && overlayActive && (
          <div className="relative h-full w-full flex flex-col justify-between pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+16px)] px-4">
            <div className="flex flex-col items-center gap-2">
              {instruction && (
                <p className="max-w-sm text-center text-sm font-medium bg-black/60 rounded-2xl px-4 py-2.5">
                  {instruction}
                </p>
              )}
              {liveMeasure.pointCount === 2 && liveMeasure.distanceMeters !== undefined && (
                <div className="w-full max-w-sm bg-black/70 rounded-2xl px-4 py-3 text-center">
                  <p className="text-xs text-white/75">Số đo ước tính</p>
                  <p className="text-3xl font-bold tabular-nums">≈ {formatMeters(liveMeasure.distanceMeters)}</p>
                  {liveMeasure.classification && (
                    <VerifyLine classification={liveMeasure.classification} className="justify-center mt-1" onDark />
                  )}
                  <p className="text-[11px] text-white/75 mt-1.5">{RULER_NOTE}</p>
                </div>
              )}
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full border-2 border-white/90 flex items-center justify-center"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-white" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => controllerRef.current?.reset()}
                disabled={liveMeasure.pointCount === 0}
                className="h-12 rounded-2xl bg-white/90 text-text-primary font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCcw size={18} /> Đo lại
              </button>
              <button
                type="button"
                onClick={exitAr}
                className="h-12 rounded-2xl bg-black/70 text-white font-semibold flex items-center justify-center gap-2"
              >
                <LogOut size={18} /> Thoát
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VerifyLine({
  classification,
  className,
  onDark,
}: {
  classification: PairClassification;
  className?: string;
  onDark?: boolean;
}) {
  const verified = classification === "same-wall";
  const Icon = verified ? CircleCheck : AlertTriangle;
  return (
    <p
      className={cn(
        "flex items-start gap-1.5 text-xs",
        verified ? (onDark ? "text-emerald-300" : "text-success") : onDark ? "text-amber-300" : "text-warning",
        className
      )}
    >
      <Icon size={14} className="shrink-0 mt-px" />
      <span>{VERIFY_TEXT[classification]}</span>
    </p>
  );
}
