import * as THREE from "three";
import {
  classifyPair,
  distance3,
  formatMeters,
  surfaceNormalFromQuaternion,
  type PairClassification,
  type Vec3,
} from "@/lib/measure";

/**
 * Phần dựng cảnh AR của "Đo nhanh bằng camera" — CHỈ được import() động sau
 * khi người dùng bấm mở camera, để three.js không nằm trong bundle của các
 * màn khác. Phiên XR do trang tạo sẵn (trong chính handler bấm nút để giữ
 * user gesture) rồi truyền vào đây.
 */

export type ArTrackingStatus = "searching" | "ready" | "no-surface";

export interface ArMeasureState {
  pointCount: 0 | 1 | 2;
  /** Mét, chưa làm tròn — chỉ làm tròn khi hiển thị. */
  distanceMeters?: number;
  classification?: PairClassification;
}

export interface ArMeasureCallbacks {
  onStatus: (status: ArTrackingStatus) => void;
  onMeasure: (state: ArMeasureState) => void;
  /** Người dùng chạm nhưng không có hit-test hợp lệ ở đúng thời điểm đó. */
  onMissedTap: () => void;
  onError: (message: string) => void;
  /** Phiên đã kết thúc (thoát, hệ thống đóng, lỗi) và tài nguyên đã dọn xong. */
  onEnd: () => void;
}

export interface ArMeasureController {
  reset: () => void;
  end: () => void;
}

interface HitSample {
  position: Vec3;
  normal: Vec3;
  matrix: Float32Array;
  time: number;
}

const NO_SURFACE_AFTER_MS = 4000;
const FRESH_HIT_MS = 150;
const PRIMARY = 0x286f65;
const ACCENT = 0xd9764f;

const HUD_TEXT: Record<ArTrackingStatus, string> = {
  searching: "Hướng camera vào vách, di chuyển chậm",
  "no-surface": "Chưa thấy bề mặt — lia chậm hoặc đổi góc",
  ready: "Chạm màn hình để đặt điểm A",
};

export async function startArMeasure(
  session: XRSession,
  callbacks: ArMeasureCallbacks,
  { overlayActive }: { overlayActive: boolean }
): Promise<ArMeasureController> {
  let ended = false;
  let hitTestSource: XRHitTestSource | undefined;
  let missTimer: ReturnType<typeof setTimeout> | undefined;
  let missedRecently = false;

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { xrCompatible: true, alpha: true, antialias: true });
  const renderer = gl ? new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true }) : null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);
  scene.add(camera);

  // Vòng ngắm: nằm trong mặt phẳng XZ của pose hit-test (trục Y = pháp tuyến)
  // → luôn áp sát bề mặt đang ngắm, kể cả vách đứng.
  const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.035, 0.05, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);

  const markerGeometry = new THREE.SphereGeometry(0.012, 16, 12);
  const markerMaterial = new THREE.MeshBasicMaterial({ color: ACCENT });
  const markers = [new THREE.Mesh(markerGeometry, markerMaterial), new THREE.Mesh(markerGeometry, markerMaterial)];
  markers.forEach((m) => {
    m.visible = false;
    scene.add(m);
  });

  // Đoạn nối dùng hình trụ mảnh — đường line WebGL luôn chỉ rộng 1px, khó thấy.
  const segment = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 1, 8),
    new THREE.MeshBasicMaterial({ color: PRIMARY })
  );
  segment.visible = false;
  scene.add(segment);

  // HUD chữ gắn trước camera — chỉ dùng khi KHÔNG có DOM overlay.
  let hudCanvas: HTMLCanvasElement | undefined;
  let hudTexture: THREE.CanvasTexture | undefined;
  if (!overlayActive) {
    hudCanvas = document.createElement("canvas");
    hudCanvas.width = 768;
    hudCanvas.height = 288;
    hudTexture = new THREE.CanvasTexture(hudCanvas);
    const hud = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.09),
      new THREE.MeshBasicMaterial({ map: hudTexture, transparent: true, depthTest: false })
    );
    hud.position.set(0, -0.1, -0.4);
    hud.renderOrder = 10;
    camera.add(hud);
  }

  let status: ArTrackingStatus | null = null;
  let latestHit: HitSample | null = null;
  let lastHitAt = performance.now();
  const points: HitSample[] = [];
  let measure: ArMeasureState = { pointCount: 0 };

  const drawHud = () => {
    if (!hudCanvas || !hudTexture) return;
    const ctx = hudCanvas.getContext("2d");
    if (!ctx) return;
    const lines: string[] = [];
    if (measure.pointCount === 2 && measure.distanceMeters !== undefined) {
      lines.push(`≈ ${formatMeters(measure.distanceMeters)} (ước tính)`);
      lines.push(
        measure.classification === "same-wall"
          ? "2 điểm cùng nằm trên 1 mặt đứng"
          : "Chưa xác minh 2 điểm cùng 1 vách"
      );
      lines.push("Chạm để đo lại · Nhấn Quay lại để thoát");
    } else {
      if (missedRecently) lines.push("Chưa có bề mặt tại điểm ngắm");
      else if (measure.pointCount === 1) lines.push("Đặt điểm thứ hai trên cùng vách");
      else lines.push(HUD_TEXT[status ?? "searching"]);
      lines.push("Nhấn Quay lại để thoát");
    }
    ctx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    ctx.fillStyle = "rgba(20, 30, 28, 0.78)";
    ctx.beginPath();
    ctx.roundRect(0, 0, hudCanvas.width, hudCanvas.height, 36);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lineHeight = hudCanvas.height / (lines.length + 1);
    lines.forEach((line, i) => {
      ctx.font = `${i === 0 ? "600 46px" : "400 34px"} system-ui, sans-serif`;
      ctx.fillText(line, hudCanvas!.width / 2, lineHeight * (i + 1), hudCanvas!.width - 48);
    });
    hudTexture.needsUpdate = true;
  };

  const emit = () => {
    callbacks.onMeasure(measure);
    drawHud();
  };

  const readHit = (frame: XRFrame): HitSample | null => {
    const refSpace = renderer?.xr.getReferenceSpace();
    if (!refSpace || !hitTestSource) return null;
    const results = frame.getHitTestResults(hitTestSource);
    if (results.length === 0) return null;
    const pose = results[0].getPose(refSpace);
    if (!pose) return null;
    const { position: p, orientation: o } = pose.transform;
    return {
      position: { x: p.x, y: p.y, z: p.z },
      normal: surfaceNormalFromQuaternion({ x: o.x, y: o.y, z: o.z, w: o.w }),
      matrix: pose.transform.matrix,
      time: performance.now(),
    };
  };

  const reset = () => {
    points.length = 0;
    markers.forEach((m) => (m.visible = false));
    segment.visible = false;
    measure = { pointCount: 0 };
    emit();
  };

  const placePoint = (hit: HitSample) => {
    points.push(hit);
    const marker = markers[points.length - 1];
    marker.position.set(hit.position.x, hit.position.y, hit.position.z);
    marker.visible = true;

    if (points.length === 1) {
      measure = { pointCount: 1 };
    } else {
      const [a, b] = points;
      const start = new THREE.Vector3(a.position.x, a.position.y, a.position.z);
      const end = new THREE.Vector3(b.position.x, b.position.y, b.position.z);
      const length = start.distanceTo(end);
      segment.position.copy(start).add(end).multiplyScalar(0.5);
      segment.scale.set(1, Math.max(length, 0.001), 1);
      segment.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        end.clone().sub(start).normalize()
      );
      segment.visible = true;
      measure = {
        pointCount: 2,
        distanceMeters: distance3(a.position, b.position),
        classification: classifyPair(a.position, a.normal, b.position, b.normal),
      };
    }
    emit();
  };

  const onSelect = (event: XRInputSourceEvent) => {
    if (points.length >= 2) {
      // Có overlay thì đo lại bằng nút riêng — tránh chạm nhầm làm mất kết quả.
      if (!overlayActive) reset();
      return;
    }
    let hit: HitSample | null = null;
    try {
      hit = readHit(event.frame);
    } catch {
      hit = null;
    }
    // Chỉ dùng hit của khung hình gần nhất nếu thật sự vừa mới có (< 150 ms).
    if (!hit && latestHit && performance.now() - latestHit.time < FRESH_HIT_MS) hit = latestHit;
    if (!hit) {
      callbacks.onMissedTap();
      missedRecently = true;
      drawHud();
      clearTimeout(missTimer);
      missTimer = setTimeout(() => {
        missedRecently = false;
        drawHud();
      }, 1500);
      return;
    }
    placePoint(hit);
  };

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    ended = true;
    clearTimeout(missTimer);
    session.removeEventListener("select", onSelect);
    session.removeEventListener("end", onSessionEnd);
    renderer?.setAnimationLoop(null);
    try {
      hitTestSource?.cancel();
    } catch {
      // phiên đã đóng thì nguồn hit-test cũng đã bị huỷ theo
    }
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((mat) => mat.dispose());
      }
    });
    hudTexture?.dispose();
    renderer?.dispose();
  };

  function onSessionEnd() {
    cleanup();
    callbacks.onEnd();
  }

  // Đăng ký sớm nhất có thể — hệ thống có thể đóng phiên ngay trong lúc khởi tạo.
  session.addEventListener("end", onSessionEnd);

  const fail = (message: string) => {
    callbacks.onError(message);
    session.end().catch(() => onSessionEnd());
  };

  const controller: ArMeasureController = {
    reset,
    end: () => {
      session.end().catch(() => onSessionEnd());
    },
  };

  if (!renderer) {
    fail("Trình duyệt không tạo được WebGL cho phiên AR.");
    return controller;
  }

  try {
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType("local");
    await renderer.xr.setSession(session);
  } catch {
    if (!ended) fail("Không khởi tạo được cảnh AR trên thiết bị này.");
    return controller;
  }

  try {
    const viewerSpace = await session.requestReferenceSpace("viewer");
    hitTestSource = await session.requestHitTestSource?.({ space: viewerSpace });
    if (!hitTestSource) throw new Error("hit-test unavailable");
  } catch {
    if (!ended) fail("Thiết bị chưa hỗ trợ dò bề mặt (hit-test) cho phiên AR này.");
    return controller;
  }

  if (ended) return controller;

  session.addEventListener("select", onSelect);
  drawHud();

  renderer.setAnimationLoop((_time: number, frame: XRFrame | undefined) => {
    if (!frame || ended) return;
    const hit = readHit(frame);
    latestHit = hit;
    const now = performance.now();
    if (hit) {
      lastHitAt = now;
      reticle.matrix.fromArray(hit.matrix);
      reticle.visible = true;
    } else {
      reticle.visible = false;
    }
    const next: ArTrackingStatus = hit ? "ready" : now - lastHitAt > NO_SURFACE_AFTER_MS ? "no-surface" : "searching";
    if (next !== status) {
      status = next;
      callbacks.onStatus(next);
      drawHud();
    }
    renderer.render(scene, camera);
  });

  return controller;
}
