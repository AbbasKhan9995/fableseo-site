"use client";
import { ArrowUpRight } from "@/components/ui/arrows";
/**
 * Shared building blocks for the Fable SEO site: rhythm, reveal, navigation,
 * section heads, FAQ rows, CTA band and footer. Everything reads the CSS tokens
 * defined in globals.css so the palette and 6px rule stay consistent.
 */
import {
  Children,
  createElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from "framer-motion";

export const ease = [0.16, 1, 0.3, 1] as const;

/** True while a media query matches. */
export function useMedia(q: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return m;
}

/** Smooth-scroll to an element id without touching the URL hash. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 76;
  window.scrollTo({ top: y, behavior: "smooth" });
}

const useIsomorphicLayout = typeof document !== "undefined" ? useLayoutEffect : useEffect;

/** Fades and lifts its children in when they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "span" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useIsomorphicLayout(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.style.setProperty("--reveal-y", `${y}px`);
    el.style.transitionDelay = `${delay}s`;
    el.dataset.armed = "true";
    const show = () => {
      el.dataset.shown = "true";
    };
    if (!("IntersectionObserver" in window)) {
      show();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay, y]);

  return createElement(as, { ref, className: `reveal ${className}` }, children);
}

/** Staggers its children in as a group, keeping the grid on the wrapper. */
export function Stagger({ children, className = "", gap = 0.08 }: { children: ReactNode; className?: string; gap?: number }) {
  return (
    <div className={className}>
      {Children.map(children, (c, i) => (
        <Reveal key={i} delay={i * gap} y={18} className="min-w-0">
          {c}
        </Reveal>
      ))}
    </div>
  );
}

/**
 * Scales a fixed-size visual down so it never overflows a narrow column,
 * keeping the scaled height so the layout around it stays correct.
 */
export function Fit({ children, className = "", max = 1 }: { children: ReactNode; className?: string; max?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const w = wrap.current;
    const i = inner.current;
    if (!w || !i) return;
    const measure = () => {
      const cw = i.scrollWidth;
      const ch = i.scrollHeight;
      if (!cw) return;
      const s = Math.min(max, w.clientWidth / cw);
      setScale(s);
      setHeight(Math.ceil(ch * s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    ro.observe(i);
    return () => ro.disconnect();
  }, [max]);

  return (
    <div ref={wrap} className={`w-full overflow-hidden ${className}`} style={{ height }}>
      <div
        ref={inner}
        className="mx-auto"
        style={{ width: "max-content", transform: `scale(${scale})`, transformOrigin: "top center" }}
      >
        {children}
      </div>
    </div>
  );
}

/** Ink button that leans a little toward the pointer. */
export function Magnetic({
  children,
  className = "",
  style,
  onClick,
  type = "button",
  disabled,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [p, setP] = useState({ x: 0, y: 0 });
  const calm = useReducedMotion();
  const move = (e: RPointerEvent<HTMLButtonElement>) => {
    if (calm || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setP({ x: (e.clientX - (r.left + r.width / 2)) * 0.14, y: (e.clientY - (r.top + r.height / 2)) * 0.18 });
  };
  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={move}
      onPointerLeave={() => setP({ x: 0, y: 0 })}
      animate={{ x: p.x, y: p.y }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-[4px] px-5 text-[14px] font-medium tracking-[-0.005em] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      style={style}
    >
      {children}
    </motion.button>
  );
}

export const card =
  "rounded-[6px] bg-[var(--surface)] shadow-[0_0_0_1px_var(--rule)]";

/** Editorial section head: eyebrow, serif display line, standfirst. */
export function SectionHead({
  eyebrow,
  title,
  sub,
  align = "left",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-4 ${align === "center" ? "items-center text-center" : ""}`}>
      {eyebrow && (
        <span
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
          style={{ color: light ? "rgba(246,241,231,.62)" : "var(--accent)" }}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className="m-0 max-w-[760px] text-[clamp(32px,4.8vw,56px)] leading-[1.03] tracking-[-0.02em]"
        style={{ color: light ? "var(--paper)" : "var(--ink)" }}
      >
        {title}
      </h2>
      {sub && (
        <p
          className="m-0 max-w-[580px] text-[16.5px] leading-[1.58]"
          style={{ color: light ? "rgba(246,241,231,.72)" : "var(--muted)" }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

/** A quiet ticker row: disciplines, tools, clients. */
export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const x = useRef(0);
  const track = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  useAnimationFrame((_, delta) => {
    if (calm || !track.current) return;
    x.current -= delta * 0.022;
    const w = track.current.scrollWidth / 2;
    if (w && Math.abs(x.current) > w) x.current += w;
    track.current.style.transform = `translateX(${x.current}px)`;
  });
  const row = [...items, ...items];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max items-center">
        {row.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            <span className="text-[12px] uppercase tracking-[0.2em] text-[var(--muted)]">{t}</span>
            <span className="mx-5 h-1 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ nav */

export interface NavLink {
  label: string;
  id?: string;
  href?: string;
}

export function Nav({
  brand,
  links,
  ctaLabel,
  onCta,
  mark,
}: {
  brand: ReactNode;
  links: NavLink[];
  ctaLabel: string;
  onCta: () => void;
  mark?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [lifted, setLifted] = useState(false);
  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    const el = document.getElementById(id);
    const y = el ? el.getBoundingClientRect().top + window.scrollY - 76 : null;
    setOpen(false);
    if (y === null) return;
    requestAnimationFrame(() => {
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  };

  return (
    <header className="sticky top-0 z-50">
      <div
        className="border-b transition-colors duration-300"
        style={{
          borderColor: lifted ? "var(--rule)" : "transparent",
          background: "var(--paper)",
          boxShadow: lifted ? "0 1px 0 rgba(27,24,21,0.04)" : undefined,
        }}
      >
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 rounded-[4px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            {mark}
            {brand}
          </button>

          <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
            {links.map((l) =>
              l.href ? (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[3px] text-[12px] uppercase tracking-[0.14em] text-[var(--muted)] outline-none transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  {l.label}
                </a>
              ) : (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => l.id && go(l.id)}
                  className="rounded-[3px] text-[12px] uppercase tracking-[0.14em] text-[var(--muted)] outline-none transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  {l.label}
                </button>
              ),
            )}
          </nav>

          <div className="hidden md:block">
            <Magnetic
              onClick={onCta}
              className="h-10 bg-[var(--ink)] px-4 text-[13px] text-[var(--paper)] hover:bg-[var(--accent)]"
            >
              {ctaLabel}
            </Magnetic>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="nav-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="grid h-11 w-11 place-items-center rounded-[4px] text-[var(--ink)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] md:hidden"
          >
            <span className="relative block h-[11px] w-[20px]">
              <span
                className="absolute left-0 top-0 h-[1.5px] w-full bg-current transition-transform"
                style={{ transform: open ? "translateY(5px) rotate(45deg)" : "none" }}
              />
              <span
                className="absolute left-0 top-[9px] h-[1.5px] w-full bg-current transition-transform"
                style={{ transform: open ? "translateY(-4px) rotate(-45deg)" : "none" }}
              />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="nav-sheet"
              aria-label="Sections"
              key="sheet"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease }}
              className="overflow-hidden border-t border-[var(--rule)] bg-[var(--paper)] md:hidden"
            >
              <div className="mx-auto flex max-w-[1180px] flex-col px-5 pb-5 pt-2">
                {links.map((l) =>
                  l.href ? (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="border-b border-[var(--rule-soft)] py-3.5 font-serif text-[22px] text-[var(--ink)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => l.id && go(l.id)}
                      className="border-b border-[var(--rule-soft)] py-3.5 text-left font-serif text-[22px] text-[var(--ink)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      {l.label}
                    </button>
                  ),
                )}
                <Magnetic
                  onClick={() => {
                    setOpen(false);
                    onCta();
                  }}
                  className="mt-5 h-11 bg-[var(--accent)] text-[var(--surface)]"
                >
                  {ctaLabel}
                </Magnetic>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ faq */

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-col">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.q} className="border-t border-[var(--rule)] last:border-b">
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`faq-${i}`}
              onClick={() => setOpen(on ? null : i)}
              className="flex w-full items-start justify-between gap-5 py-5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              <span className="font-serif text-[19px] leading-[1.3] text-[var(--ink)]">{it.q}</span>
              <span
                className="mt-1 grid h-5 w-5 flex-none place-items-center text-[var(--accent)]"
                aria-hidden="true"
                style={{ transform: on ? "rotate(45deg)" : "none", transition: "transform .25s ease" }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  id={`faq-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="overflow-hidden"
                >
                  <p className="m-0 max-w-[620px] pb-6 pr-8 text-[15.5px] leading-[1.6] text-[var(--muted)]">{it.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ cta band */

export function CtaBand({
  eyebrow,
  title,
  body,
  ctaLabel,
  onCta,
  secondaryLabel,
  onSecondary,
}: {
  eyebrow?: string;
  title: string;
  body: string;
  ctaLabel: string;
  onCta: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  return (
    <section className="relative overflow-hidden bg-[var(--ink)] px-5 py-24 text-[var(--paper)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 80% at 82% 18%, rgba(163,58,30,.42), rgba(163,58,30,0) 62%), radial-gradient(50% 60% at 6% 100%, rgba(241,226,211,.10), rgba(241,226,211,0) 70%)",
        }}
      />
      <div className="relative mx-auto flex max-w-[1180px] flex-col gap-7">
        <SectionHead eyebrow={eyebrow} title={title} sub={body} light />
        <div className="flex flex-wrap gap-3">
          <Magnetic onClick={onCta} className="bg-[var(--accent)] text-[var(--surface)] hover:bg-[var(--paper)] hover:text-[var(--ink)]">
            {ctaLabel}
          </Magnetic>
          {secondaryLabel && onSecondary && (
            <Magnetic
              onClick={onSecondary}
              className="bg-transparent text-[var(--paper)] shadow-[0_0_0_1px_rgba(246,241,231,.34)] hover:bg-[rgba(246,241,231,.08)]"
            >
              {secondaryLabel}
            </Magnetic>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ footer */

export function Footer({
  brand,
  tagline,
  columns,
  email,
  site,
}: {
  brand: ReactNode;
  tagline: string;
  columns: { title: string; links: NavLink[] }[];
  email: string;
  site: string;
}) {
  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--paper-deep)] px-5 pb-10 pt-14">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex max-w-[330px] flex-col gap-4">
            <div>{brand}</div>
            <p className="m-0 text-[14.5px] leading-[1.6] text-[var(--muted)]">{tagline}</p>
            <a
              href={`mailto:${email}`}
              className="w-fit font-serif text-[19px] text-[var(--ink)] underline decoration-[var(--accent)] decoration-1 underline-offset-4 outline-none transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {email}
            </a>
          </div>
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--faint)]">{col.title}</span>
              {col.links.map((l) =>
                l.href ? (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-fit items-center gap-1.5 rounded-[3px] text-[14.5px] text-[var(--ink-soft)] outline-none transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    {l.label}
                    <ArrowUpRight />
                  </a>
                ) : (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => l.id && scrollToId(l.id)}
                    className="w-fit rounded-[3px] text-left text-[14.5px] text-[var(--ink-soft)] outline-none transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    {l.label}
                  </button>
                ),
              )}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-5 text-[12px] text-[var(--faint)]">
          <span>© {new Date().getFullYear()} Fable SEO</span>
          <span className="tabular-nums">{site}</span>
        </div>
      </div>
    </footer>
  );
}
