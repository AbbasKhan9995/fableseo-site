"use client";
import { useState } from "react";

export interface DeckTab {
  name: string;
  color: string;
  note: string;
}

function readOn(hex: string) {
  const v = hex.replace("#", "");
  if (v.length !== 6) return "#f6f1e7";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.42 ? "#1b1815" : "#f6f1e7";
}

/**
 * The audit library as a deck of coloured chapter tabs standing on a shelf.
 * Hover or focus a tab to lift it; select one to read what the crawl found.
 */
export default function FanDeck({ tabs }: { tabs: DeckTab[] }) {
  const [active, setActive] = useState(0);
  const tab = tabs[active];

  return (
    <div className="flex w-[460px] max-w-full flex-col items-center gap-0">
      <div className="relative h-[268px] w-full">
        <div className="absolute inset-x-6 bottom-[54px] h-[214px]">
          {tabs.map((t, i) => {
            const n = tabs.length;
            const mid = (n - 1) / 2;
            const left = 6 + i * (400 / Math.max(1, n - 0.2));
            const on = i === active;
            return (
              <button
                key={t.name}
                type="button"
                aria-pressed={on}
                aria-label={`${t.name}: ${t.note}`}
                onClick={() => setActive(i)}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group absolute bottom-0 w-[46px] cursor-pointer rounded-t-[4px] outline-none transition-transform duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                style={{
                  left,
                  height: 186 + (i % 3) * 12,
                  background: t.color,
                  transformOrigin: "bottom center",
                  transform: `rotate(${(i - mid) * 1.7}deg) translateY(${on ? -22 : 0}px)`,
                  boxShadow: "0 -1px 0 rgba(246,241,231,.28) inset, 0 10px 18px -14px rgba(27,24,21,.55)",
                  zIndex: on ? 30 : 10 + i,
                }}
              >
                <span
                  className="absolute inset-x-0 top-3 flex justify-center text-[10px] font-medium uppercase tracking-[0.16em]"
                  style={{ color: readOn(t.color), writingMode: "vertical-rl" }}
                >
                  {t.name}
                </span>
                <span
                  className="absolute inset-x-0 bottom-2 text-center text-[9px] tabular-nums opacity-60"
                  style={{ color: readOn(t.color) }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
        <div className="absolute inset-x-3 bottom-[50px] h-[2px] rounded-full bg-[var(--rule-strong,rgba(27,24,21,.24))]" aria-hidden="true" />
        <div className="absolute inset-x-3 bottom-[44px] h-[6px] rounded-b-[4px] bg-[rgba(27,24,21,.06)]" aria-hidden="true" />
      </div>
      <div className="flex w-full items-start gap-4 border-t border-[var(--rule)] pt-4">
        <span className="mt-0.5 w-6 flex-none text-[11px] tabular-nums text-[var(--faint)]">§{String(active + 1).padStart(2, "0")}</span>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-medium uppercase tracking-[0.12em] text-[var(--ink)]">{tab.name}</span>
          <span className="text-[14.5px] leading-[1.5] text-[var(--muted)]" aria-live="polite">
            {tab.note}
          </span>
        </div>
      </div>
    </div>
  );
}
