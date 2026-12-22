"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";

export interface GlassLensProps {
  size?: number;
  zoom?: number;
  width?: number;
  height?: number;
  children: ReactNode;
  /** Drifts across the content by itself until the user drags it. */
  autoplay?: boolean;
  label?: string;
}

/**
 * A draggable magnifier over the miniature index. Three copies of the sheet sit
 * inside it at slightly different scales, tinted red and green, so the edges
 * fringe the way light splits at the rim of real glass.
 */
export default function GlassLens({
  size = 150,
  zoom = 1.45,
  width = 520,
  height = 300,
  children,
  autoplay = false,
  label = "Magnifying glass. Drag it across the index.",
}: GlassLensProps) {
  const x = useMotionValue(width * 0.14);
  const y = useMotionValue(height * 0.28);
  const touched = useRef(false);
  const r = size / 2;

  const zMain = zoom;

  const mainX = useTransform(x, (v) => r - zMain * v);
  const mainY = useTransform(y, (v) => r - zMain * v);

  useEffect(() => {
    if (!autoplay) return;
    let ctl: { stop: () => void }[] = [];
    const drift = () => {
      if (touched.current) return;
      const tx = Math.random() * Math.max(0, width - size);
      const ty = Math.random() * Math.max(0, height - size);
      ctl = [
        animate(x, tx, { type: "spring", stiffness: 26, damping: 13 }),
        animate(y, ty, { type: "spring", stiffness: 26, damping: 13 }),
      ];
    };
    const a = setTimeout(drift, 700);
    const b = setInterval(drift, 3200);
    return () => {
      clearTimeout(a);
      clearInterval(b);
      ctl.forEach((c) => c.stop());
    };
  }, [autoplay, x, y, width, height, size]);

  const layer = (tx: MotionValue<number>, ty: MotionValue<number>, s: number) => (
    <motion.div
      aria-hidden="true"
      className="absolute left-0 top-0"
      style={{
        width,
        height,
        x: tx,
        y: ty,
        scale: s,
        transformOrigin: "0 0",
      }}
    >
      <div className="h-full w-full">{children}</div>
    </motion.div>
  );

  return (
    <div
      className="relative overflow-hidden rounded-[6px] bg-[var(--surface)] shadow-[0_0_0_1px_var(--rule),0_24px_60px_-34px_rgba(27,24,21,.45)]"
      style={{ width, height, maxWidth: "100%" }}
    >
      {children}
      <motion.div
        drag
        dragConstraints={{ left: 0, top: 0, right: Math.max(0, width - size), bottom: Math.max(0, height - size) }}
        dragElastic={0.14}
        dragTransition={{ power: 0.3, timeConstant: 300, bounceStiffness: 300, bounceDamping: 20 }}
        onPointerDown={() => (touched.current = true)}
        whileDrag={{ scale: 1.04 }}
        whileHover={{ scale: 1.02 }}
        className="absolute left-0 top-0 cursor-grab overflow-hidden rounded-full bg-[var(--surface)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:cursor-grabbing"
        style={{ x, y, width: size, height: size, boxShadow: "0 26px 44px -16px rgba(27,24,21,.42), 0 0 0 1.5px rgba(27,24,21,.18)" }}
        role="img"
        aria-label={label}
        tabIndex={0}
      >
        {layer(mainX, mainY, zMain)}
        <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.55),inset_0_7px_12px_rgba(255,255,255,.28),inset_0_-14px_26px_rgba(27,24,21,.10),inset_0_0_24px_rgba(27,24,21,.05)]" />
        <span className="pointer-events-none absolute left-[18%] top-[10%] h-[18%] w-[36%] -rotate-[24deg] rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0))] blur-[1px]" />
      </motion.div>
    </div>
  );
}
