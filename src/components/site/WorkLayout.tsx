"use client";
// Layout switch for the engagement index: six tiles glide between four
// arrangements, and a tile opened fills the frame with its note.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Layout = "grid" | "row" | "feature" | "pile";
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  z: number;
}

export interface WorkTile {
  id: string;
  title: string;
  meta?: string;
  note?: string;
  art: string;
  ui?: ReactNode;
}

const DESIGN_W = 640;
const DESIGN_H = 340;
const G = 10;

function rects(layout: Layout, n: number, W: number, H: number): Rect[] {
  const k = W / DESIGN_W;
  return Array.from({ length: n }, (_, i) => {
    switch (layout) {
      case "grid": {
        const w = (W - G * 2) / 3,
          h = (H - G) / 2;
        return { x: (i % 3) * (w + G), y: Math.floor(i / 3) * (h + G), w, h, r: 0, z: 1 };
      }
      case "row": {
        const w = (W - G * (n - 1)) / n,
          h = 190 * k;
        return { x: i * (w + G), y: (H - h) / 2, w, h, r: 0, z: 1 };
      }
      case "feature": {
        if (i === 0) return { x: 0, y: 0, w: 420 * k, h: H, r: 0, z: 1 };
        const h = (H - G * (n - 2)) / (n - 1);
        return { x: 430 * k, y: (i - 1) * (h + G), w: W - 430 * k, h, r: 0, z: 1 };
      }
      case "pile": {
        const rot = [-9, 6, -4, 10, -2, 3][i % 6];
        const w = 240 * k,
          h = 170 * Math.min(1.4, k);
        return { x: W / 2 - w / 2 + (i - n / 2) * 14 * k, y: H / 2 - h / 2 + Math.abs(i - n / 2) * 4 * k, w, h, r: rot, z: i + 1 };
      }
    }
  });
}

/** Two readable columns on a phone, where four arrangements would be invisible. */
function narrowRects(n: number, W: number, H: number): Rect[] {
  const cols = 2,
    rows = Math.max(1, Math.ceil(n / cols));
  const w = (W - G * (cols - 1)) / cols;
  const h = (H - G * (rows - 1)) / rows;
  return Array.from({ length: n }, (_, i) => ({
    x: (i % cols) * (w + G),
    y: Math.floor(i / cols) * (h + G),
    w,
    h,
    r: 0,
    z: 1,
  }));
}

export interface WorkLayoutProps {
  items: WorkTile[];
  /** Changes layouts by itself until the user interacts. */
  autoplay?: boolean;
  openId?: string | null;
  onOpenChange?: (id: string | null) => void;
}

export default function WorkLayout({ items, autoplay = false, openId, onOpenChange }: WorkLayoutProps) {
  const [layout, setLayout] = useState<Layout>("feature");
  const [innerOpen, setInnerOpen] = useState<string | null>(null);
  const open = openId !== undefined ? openId : innerOpen;
  const setOpen = (id: string | null) => {
    setInnerOpen(id);
    onOpenChange?.(id);
  };
  const touched = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const [colW, setColW] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setColW(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = colW > 0 && colW < 620;
  const W = narrow ? colW : Math.min(DESIGN_W, colW || DESIGN_W);
  const H = narrow ? Math.round(W * 1.06) : Math.round((W * DESIGN_H) / DESIGN_W);
  const shown: Layout = narrow ? "grid" : layout;
  const boxes = narrow ? narrowRects(items.length, W, H) : rects(shown, items.length, W, H);
  const openTile = items.find((i) => i.id === open);

  useEffect(() => {
    if (!autoplay || narrow) return;
    const order: Layout[] = ["feature", "pile", "row", "grid"];
    let k = 0;
    const t = setInterval(() => {
      if (touched.current) return clearInterval(t);
      setLayout(order[k++ % order.length]);
    }, 2600);
    return () => clearInterval(t);
  }, [autoplay, narrow]);

  useEffect(() => {
    if (openId) touched.current = true;
  }, [openId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div ref={wrap} className="flex w-full flex-col items-center gap-4" onPointerDown={() => (touched.current = true)}>
      {!narrow && (
        <div role="group" aria-label="Arrangement" className="grid grid-cols-4 rounded-[6px] bg-[var(--paper-deep)] p-[3px] shadow-[0_0_0_1px_var(--rule)]">
          {(["grid", "row", "feature", "pile"] as Layout[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={layout === l}
              onClick={() => {
                touched.current = true;
                setOpen(null);
                setLayout(l);
              }}
              className="relative z-10 h-8 rounded-[4px] px-4 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--muted)] outline-none transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {layout === l && (
                <motion.span
                  layoutId="work-segment"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-[4px] bg-[var(--surface)] shadow-[0_1px_0_var(--rule),0_0_0_1px_var(--rule)]"
                />
              )}
              {l}
            </button>
          ))}
        </div>
      )}

      <div className="relative w-full overflow-hidden" style={{ height: H, maxWidth: W }}>
        <div className="absolute left-0 top-0" style={{ width: W, height: H }}>
          {items.map((p, i) => {
            const isOpen = open === p.id;
            const b = isOpen ? { x: 0, y: 0, w: W, h: H, r: 0, z: 50 } : boxes[i];
            return (
              <motion.button
                key={p.id}
                type="button"
                aria-label={isOpen ? `Close ${p.title}` : `Open ${p.title}`}
                aria-expanded={isOpen}
                onClick={() => {
                  touched.current = true;
                  setOpen(isOpen ? null : p.id);
                }}
                className="absolute left-0 top-0 overflow-hidden text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                initial={false}
                animate={{
                  x: b.x,
                  y: b.y,
                  width: b.w,
                  height: b.h,
                  rotate: b.r,
                  zIndex: b.z,
                  opacity: open && !isOpen ? 0.22 : 1,
                  borderRadius: 6,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 26, mass: 0.9, delay: open ? 0 : i * 0.025, zIndex: { duration: 0 } }}
                style={{
                  background: p.art,
                  boxShadow: layout === "pile" || isOpen ? "0 18px 40px -16px rgba(27,24,21,.45)" : "0 0 0 1px rgba(27,24,21,.16)",
                }}
                whileHover={{ scale: open ? 1 : 1.015 }}
              >
                {p.ui && (
                  <span className="pointer-events-none absolute inset-0" aria-hidden="true">
                    {p.ui}
                  </span>
                )}
                <AnimatePresence>
                  {!isOpen && shown !== "row" && !open && (
                    <motion.span
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-3.5"
                      style={{ background: "linear-gradient(0deg, rgba(27,24,21,.62), rgba(27,24,21,0))" }}
                    >
                      <span className="font-serif text-[15px] leading-[1.15] text-[#f6f1e7]">{p.title}</span>
                      {p.meta && <span className="text-[10.5px] uppercase tracking-[0.1em] text-[rgba(246,241,231,.78)]">{p.meta}</span>}
                    </motion.span>
                  )}
                </AnimatePresence>
                <AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: 0.15 }}
                      className="absolute inset-0 flex flex-col justify-end gap-2.5 p-6"
                      style={{ background: "linear-gradient(0deg, rgba(27,24,21,.72), rgba(27,24,21,.05) 70%)" }}
                    >
                      <span className="text-[10.5px] uppercase tracking-[0.18em] text-[rgba(246,241,231,.7)]">{p.meta}</span>
                      <span className="max-w-[440px] font-serif text-[27px] leading-[1.12] text-[#f6f1e7]">{p.title}</span>
                      {p.note && <span className="max-w-[420px] text-[14.5px] leading-[1.5] text-[rgba(246,241,231,.88)]">{p.note}</span>}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
      <p className="m-0 text-center text-[12.5px] text-[var(--muted)]" aria-live="polite">
        {openTile ? "Tap the tile again to close the note." : narrow ? "Tap a tile to read the note." : "Switch arrangements, or open a tile. Esc closes it."}
      </p>
    </div>
  );
}
