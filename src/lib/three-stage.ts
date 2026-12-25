import { SRGBColorSpace, WebGLRenderer } from "three";

export type StageHandles = {
  update: (elapsed: number, delta: number) => void;
  render: (renderer: WebGLRenderer) => void;
  resize?: (width: number, height: number) => void;
  dispose?: () => void;
};

export type MountedStage = {
  invalidate: () => void;
  dispose: () => void;
};

type MountOptions = {
  canvas: HTMLCanvasElement;
  init: (renderer: WebGLRenderer) => StageHandles;
  maxDpr?: number;
  onReady?: () => void;
  onError?: (error: unknown) => void;
};

/**
 * Shared WebGL stage lifecycle: renderer setup, capped DPR, resize, offscreen
 * pausing, reduced-motion behaviour and deterministic disposal.
 */
export function mountStage({
  canvas,
  init,
  maxDpr = 1.75,
  onReady,
  onError,
}: MountOptions): MountedStage {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    onError?.(error);
    return { invalidate: () => {}, dispose: () => {} };
  }

  renderer.outputColorSpace = SRGBColorSpace;

  let handles: StageHandles | null = null;
  try {
    handles = init(renderer);
  } catch (error) {
    onError?.(error);
    renderer.dispose();
    return { invalidate: () => {}, dispose: () => {} };
  }

  let rafId = 0;
  let visible = true;
  let disposed = false;
  let readySignalled = false;
  let last = performance.now();
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const resize = () => {
    if (!handles) return;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    handles.resize?.(width, height);
    kick();
  };

  const frame = () => {
    rafId = 0;
    if (disposed || !handles) return;
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    handles.update(now / 1000, delta);
    handles.render(renderer);
    if (!readySignalled) {
      readySignalled = true;
      onReady?.();
    }
  };

  const loop = () => {
    frame();
    if (!disposed && !reducedQuery.matches && visible && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }
  };

  function kick() {
    if (disposed || rafId !== 0) return;
    rafId = requestAnimationFrame(loop);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) kick();
    },
    { threshold: 0.02 },
  );
  intersectionObserver.observe(canvas);

  const onVisibility = () => {
    if (!document.hidden) kick();
  };
  const onReducedChange = () => kick();
  const onPointerFeedback = () => kick();

  document.addEventListener("visibilitychange", onVisibility);
  reducedQuery.addEventListener("change", onReducedChange);
  canvas.addEventListener("pointerdown", onPointerFeedback);
  canvas.addEventListener("pointermove", onPointerFeedback);
  canvas.addEventListener("pointerup", onPointerFeedback);
  resize();

  return {
    invalidate: kick,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      rafId = 0;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedQuery.removeEventListener("change", onReducedChange);
      canvas.removeEventListener("pointerdown", onPointerFeedback);
      canvas.removeEventListener("pointermove", onPointerFeedback);
      canvas.removeEventListener("pointerup", onPointerFeedback);
      try {
        handles?.dispose?.();
      } catch {
        // A partial scene teardown is still better than blocking the page.
      }
      handles = null;
      renderer.dispose();
    },
  };
}
