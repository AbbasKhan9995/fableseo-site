"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* clipboard unavailable */
    }
    ta.remove();
  }
}

export interface CopyChipProps {
  value: string;
  display?: string;
  label?: string;
}

/** An address chip: the icon becomes a tick, a tooltip pops above, the text flashes. */
export function CopyChip({ value, display, label = "Copy email" }: CopyChipProps) {
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  const copy = async () => {
    await writeClipboard(value);
    setCopied(true);
    setBurst((b) => b + 1);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative inline-flex">
      <AnimatePresence>
        {copied && (
          <motion.span
            key={burst}
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 600, damping: 22 }}
            style={{ x: "-50%" }}
            className="pointer-events-none absolute -top-10 left-1/2 whitespace-nowrap rounded-[4px] bg-[var(--ink)] px-2.5 py-1 text-[12px] font-medium text-[var(--paper)]"
          >
            Copied
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={copy}
        whileTap={{ scale: 0.97 }}
        aria-label={`${label}: ${value}`}
        className="relative flex h-11 items-center gap-2.5 overflow-hidden rounded-[4px] bg-[var(--surface)] pl-3.5 pr-1.5 shadow-[0_0_0_1px_var(--rule)] outline-none transition-shadow hover:shadow-[0_0_0_1px_var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <AnimatePresence>
          {copied && (
            <motion.span
              key={burst}
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: "var(--accent)" }}
              initial={{ opacity: 0.18, clipPath: "circle(0% at 90% 50%)" }}
              animate={{ opacity: 0, clipPath: "circle(140% at 90% 50%)" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </AnimatePresence>
        <span className="relative text-[13.5px] tracking-[-0.005em] text-[var(--ink)]">{display ?? value}</span>
        <span
          className="relative grid h-7 w-7 place-items-center rounded-[3px] bg-[var(--accent-soft)]"
          style={{ color: copied ? "var(--accent)" : "var(--muted)" }}
          aria-hidden="true"
        >
          <AnimatePresence initial={false}>
            {copied ? (
              <motion.span key="check" className="absolute inset-0 flex items-center justify-center" initial={{ scale: 0.4, rotate: -45, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: 0.05 }} />
                </svg>
              </motion.span>
            ) : (
              <motion.span key="copy" className="absolute inset-0 flex items-center justify-center" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, rotate: 45, opacity: 0 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="8" width="12" height="12" rx="1.5" />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>
    </div>
  );
}
