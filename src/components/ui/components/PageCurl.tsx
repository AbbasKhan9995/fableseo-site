"use client";
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent } from "framer-motion";

type P = [number, number];

export interface PageCurlProps {
  width?: number;
  height?: number;
  front?: ReactNode;
  back?: ReactNode;
  /** Peeks the corner by itself until the user grabs it. */
  autoplay?: boolean;
}

// Clip a polygon to the half-plane (p - m)·n <= 0 (Sutherland–Hodgman, one edge).
function clip(poly: P[], m: P, n: P, keepInside: boolean): P[] {
  const side = (p: P) => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * (keepInside ? 1 : -1);
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if (sa * sb < 0) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
const reflect = (p: P, m: P, n: P): P => {
  const d = (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1];
  return [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1]];
};
const poly = (pts: P[]) => (pts.length ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "polygon(0 0)");

const FRONT = (
  <div className="flex h-full flex-col justify-between p-7">
    <div className="flex flex-col gap-2.5">
      <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">Margin note</span>
      <span className="max-w-[280px] font-serif text-[22px] leading-[1.22] text-[var(--ink)]">
        Lead with the season, not the sale.
      </span>
      <span className="max-w-[280px] text-[13.5px] leading-[1.55] text-[var(--muted)]">
        The collection page opens on a discount banner. Move it below the fold, put the editorial line where the H1 sits,
        and keep the first screen for the room it is photographed in.
      </span>
    </div>
    <span className="text-[12px] italic text-[var(--faint)]">— turn the corner</span>
  </div>
);

const BACK = (
  <div className="flex h-full flex-col gap-3 p-7">
    <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">Outline, v3</span>
    <span className="font-serif text-[19px] leading-[1.2] text-[var(--ink)]">Collection page, template B</span>
    <div className="mt-1 flex flex-col gap-2">
      {[
        ["H1", "The winter edit"],
        ["Lede", "Sixty words, one sentence of season, one of provenance"],
        ["Grid", "Six products, filters under, no sale rail"],
        ["Links", "Three rooms, two guides, one journal"],
        ["Schema", "ItemList + Product, prices in the markup"],
      ].map(([k, v]) => (
        <div key={k} className="flex items-baseline gap-3 border-b border-[var(--rule-soft)] pb-2">
          <span className="w-12 flex-none text-[10.5px] uppercase tracking-[0.12em] text-[var(--faint)]">{k}</span>
          <span className="text-[12.5px] leading-[1.4] text-[var(--ink-soft)]">{v}</span>
        </div>
      ))}
    </div>
  </div>
);

/**
 * A page you peel from the corner. The fold line is the perpendicular bisector
 * between the corner and your pointer: the page is clipped on one side of it,
 * and the folded flap is the corner region mirrored across it, shaded as the
 * paper's back. Let go far enough and it peels off; otherwise it lies back down.
 */
export default function PageCurl({ width = 400, height = 280, front = FRONT, back = BACK, autoplay = false }: PageCurlProps) {
  const C: P = [width, height];
  const px = useMotionValue(width);
  const py = useMotionValue(height);
  const [shape, setShape] = useState({ page: poly([[0, 0], [width, 0], [width, height], [0, height]]), flap: "polygon(0 0)", shadow: "polygon(0 0)", angle: 0, mid: [width, height] as P });
  const [peeled, setPeeled] = useState(false);
  const dragging = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // The page is drawn at its own size, then scaled to whatever column it sits in,
  // so it never widens a narrow screen.
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const room = el.parentElement?.clientWidth ?? width;
      setScale(Math.min(1, room / width));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement ?? el);
    return () => ro.disconnect();
  }, [width]);

  const compute = () => {
    const p: P = [px.get(), py.get()];
    const dx = C[0] - p[0], dy = C[1] - p[1];
    const len = Math.hypot(dx, dy);
    const rect: P[] = [[0, 0], [width, 0], [width, height], [0, height]];
    if (len < 1) {
      setShape((s) => ({ ...s, page: poly(rect), flap: "polygon(0 0)", shadow: "polygon(0 0)" }));
      return;
    }
    const n: P = [dx / len, dy / len];
    const m: P = [(C[0] + p[0]) / 2, (C[1] + p[1]) / 2];
    const page = clip(rect, m, n, true);
    const folded = clip(rect, m, n, false).map((q) => reflect(q, m, n));
    // a soft shadow strip just beyond the fold on the page side
    const sm: P = [m[0] - n[0] * 14, m[1] - n[1] * 14];
    const shadow = clip(clip(rect, m, n, true), sm, n, false);
    setShape({ page: poly(page), flap: poly(folded), shadow: poly(shadow), angle: (Math.atan2(n[1], n[0]) * 180) / Math.PI, mid: m });
  };
  useMotionValueEvent(px, "change", compute);
  useMotionValueEvent(py, "change", compute);

  const settle = () => {
    const far = Math.hypot(C[0] - px.get(), C[1] - py.get()) > Math.hypot(width, height) * 0.6;
    if (far) {
      setPeeled(true);
      animate(px, -width * 1.1, { type: "spring", stiffness: 60, damping: 16 });
      animate(py, -height * 0.9, { type: "spring", stiffness: 60, damping: 16 });
    } else {
      animate(px, width, { type: "spring", stiffness: 300, damping: 24 });
      animate(py, height, { type: "spring", stiffness: 300, damping: 24 });
    }
  };

  const reset = () => {
    setPeeled(false);
    animate(px, width, { type: "spring", stiffness: 120, damping: 20 });
    animate(py, height, { type: "spring", stiffness: 120, damping: 20 });
  };

  useEffect(() => {
    if (!autoplay) return;
    const peek = async () => {
      if (touched.current) return;
      animate(px, [width, width - 120, width - 70, width], { duration: 2, ease: "easeInOut" });
      animate(py, [height, height - 90, height - 50, height], { duration: 2, ease: "easeInOut" });
    };
    const a = setTimeout(peek, 700);
    const t = setInterval(peek, 3600);
    return () => {
      clearTimeout(a);
      clearInterval(t);
    };
  }, [autoplay, px, py, width, height]);

  const local = (e: RPointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * width, ((e.clientY - r.top) / r.height) * height] as P;
  };

  return (
    <div className="flex w-full flex-col items-center gap-4" style={{ maxWidth: width, overflow: "hidden" }}>
      <div
        ref={stage}
        className="relative touch-none select-none"
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "top center",
          marginBottom: height * (scale - 1),
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          const [x, y] = local(e);
          px.set(Math.min(width, x));
          py.set(Math.min(height, y));
        }}
        onPointerUp={() => {
          if (dragging.current) {
            dragging.current = false;
            settle();
          }
        }}
        onPointerCancel={() => {
          if (dragging.current) {
            dragging.current = false;
            settle();
          }
        }}
      >
        {/* what is underneath */}
        <div className="absolute inset-0 overflow-hidden rounded-[6px] bg-[var(--paper-deep)] shadow-[inset_0_0_0_1px_var(--rule)]">{back}</div>
        {/* the page, clipped at the fold */}
        <div className="absolute inset-0 overflow-hidden rounded-[6px] bg-[var(--surface)] shadow-[0_0_0_1px_var(--rule)]" style={{ clipPath: shape.page }}>
          {front}
          <div className="absolute inset-0" style={{ clipPath: shape.shadow, background: "rgba(27,24,21,.08)" }} />
        </div>
        {/* the folded flap: the back of the paper, shaded toward the crease */}
        <div className="pointer-events-none absolute left-0 top-0" style={{ width, height, overflow: "visible", filter: "drop-shadow(-6px 8px 10px rgba(27,24,21,.18))" }}>
          <div
            className="absolute left-0 top-0"
            style={{
              width,
              height,
              clipPath: shape.flap,
              background: `linear-gradient(${shape.angle + 90}deg, #efe7d8, #fffdf7 45%, #e5dccb)`,
            }}
          />
        </div>
        {/* grab handle */}
        {!peeled && (
          <motion.button
            type="button"
            aria-label="Peel the corner. Press Enter to peel it off."
            onPointerDown={(e) => {
              touched.current = true;
              dragging.current = true;
              (e.currentTarget.parentElement as Element).setPointerCapture?.(e.pointerId);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              touched.current = true;
              setPeeled(true);
              animate(px, -width * 1.1, { type: "spring", stiffness: 60, damping: 16 });
              animate(py, -height * 0.9, { type: "spring", stiffness: 60, damping: 16 });
            }}
            className="absolute h-14 w-14 cursor-grab rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:cursor-grabbing"
            style={{ x: px, y: py, left: -40, top: -40 }}
          />
        )}
      </div>
      <motion.button
        type="button"
        onClick={() => {
          touched.current = true;
          reset();
        }}
        animate={{ opacity: peeled ? 1 : 0.4 }}
        disabled={!peeled}
        className="h-9 rounded-[4px] bg-[var(--ink)] px-4 text-[13px] font-medium text-[var(--paper)] outline-none transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-default"
      >
        Fold it back
      </motion.button>
    </div>
  );
}
