"use client";
import { Reveal } from "@/components/ui/parts";
import { ArrowUpRight } from "@/components/ui/arrows";
import { CONTEXTUAL } from "@/components/site/serviceData";

const TYPES = [
  { name: "Guest posts", note: "A new article written around your topic, published on a live site in your niche." },
  { name: "Link insertions", note: "Your link added to a page that is already indexed and already getting traffic." },
  { name: "Press releases", note: "Your news written up and syndicated across business and news sites." },
  { name: "Editorial links", note: "Placements inside real articles, chosen for relevance before authority." },
];

export default function Partner() {
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className="scroll-mt-20 bg-[var(--ink)] px-5 py-20 text-[var(--paper)] md:py-24"
    >
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <Reveal>
          <div className="flex flex-col gap-5">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#d98a6e]">
              The placement arm
            </span>
            <h2
              id="partners-title"
              className="m-0 max-w-[560px] text-[clamp(30px,4vw,46px)] leading-[1.05] tracking-[-0.02em] text-[var(--paper)]"
            >
              Links, insertions and press, handled properly.
            </h2>
            <p className="m-0 max-w-[520px] text-[16px] leading-[1.6] text-[rgba(246,241,231,0.74)]">
              The off-page half of the work runs through Contextual Domain: an open catalogue of 400+ checked
              publishers. Guest posts, link insertions, editorial placements and press releases — with the domain, niche,
              turnaround and price on every row before anything is ordered.
            </p>
            <p className="m-0 max-w-[520px] text-[16px] leading-[1.6] text-[rgba(246,241,231,0.74)]">
              Every link is re-checked every 30 days. If one is removed or nofollowed, it is replaced.
            </p>
            <a
              href={CONTEXTUAL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex w-fit items-center gap-2 rounded-[6px] bg-[var(--paper)] px-5 py-3 text-[13.5px] font-medium text-[var(--ink)] outline-none transition-colors hover:bg-[var(--accent)] hover:text-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--paper)]"
            >
              Open the catalogue
              <ArrowUpRight />
            </a>
            <p className="m-0 text-[12.5px] leading-[1.6] text-[rgba(246,241,231,0.55)]">
              You approve every page before it goes live. Anchor-text mix is tracked so exact-match links stay at a
              natural share.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="m-0 flex list-none flex-col border-t border-[rgba(246,241,231,0.18)] p-0">
            {TYPES.map((t, i) => (
              <li
                key={t.name}
                className="flex gap-4 border-b border-[rgba(246,241,231,0.18)] py-4 first:pt-4"
              >
                <span className="w-6 flex-none pt-1 text-[11px] tabular-nums text-[rgba(246,241,231,0.62)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-serif text-[20px] leading-[1.2] text-[var(--paper)]">{t.name}</span>
                  <span className="text-[13.5px] leading-[1.5] text-[rgba(246,241,231,0.66)]">{t.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
