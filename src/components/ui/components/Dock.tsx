"use client";

export interface DockApp {
  name: string;
  short: string;
  color: string;
  note: string;
}

/**
 * The working shelf: the tools a four-week diagnostic actually runs on.
 * Typographic tiles rather than logos, so nothing pretends to be an integration.
 */
/** Light tiles take ink text, dark tiles take cream, so every label clears 4.5:1. */
function inkOn(tile: string) {
  const n = parseInt(tile.slice(1), 16);
  const luma = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return luma < 150 ? "#f6f1e7" : "#1b1815";
}

export default function Dock({ apps }: { apps: DockApp[] }) {
  return (
    <div className="w-[440px] max-w-full">
      <div className="rounded-[6px] bg-[var(--surface)] p-3 shadow-[0_0_0_1px_var(--rule),0_18px_40px_-30px_rgba(27,24,21,.5)]">
        <ul className="m-0 grid list-none grid-cols-4 gap-2.5 p-0">
          {apps.map((a) => (
            <li key={a.name} className="flex flex-col items-center gap-1.5">
              <span
                className="grid h-[64px] w-full place-items-center rounded-[4px] text-[15px] font-medium tracking-[0.04em] transition-transform duration-300 ease-out hover:-translate-y-1"
                style={{ background: a.color, color: inkOn(a.color) }}
                title={a.note}
              >
                {a.short}
              </span>
              <span className="text-center text-[10.5px] leading-[1.25] text-[var(--muted)]">{a.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-[var(--rule-soft)] px-1 pt-2.5 text-[11px] text-[var(--faint)]">
          <span>One stack, one weekly read-out.</span>
          <span className="tabular-nums">v. 2026</span>
        </div>
      </div>
    </div>
  );
}
