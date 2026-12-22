"use client";
import { Reveal, SectionHead, Stagger } from "@/components/ui/parts";
import { ArrowUpRight } from "@/components/ui/arrows";

const STATS = [
  {
    figure: "53%",
    line: "of trackable traffic to a website still comes from organic search — the largest single channel.",
    source: "BrightEdge, 2019",
    href: "https://www.brightedge.com/blog/organic-share-of-traffic-increases-to-53",
  },
  {
    figure: "26.1%",
    line: "click-through rate of the first Google result, against 0.8% at position ten. Rank one, or be summarised away.",
    source: "Advanced Web Ranking, 2025",
    href: "https://digital.marketing/graphics/google-organic-ctr-by-position",
  },
  {
    figure: "8% vs 15%",
    line: "clicks on a result when an AI summary is present, against when it is not. Roughly one search in five came back summarised.",
    source: "Pew Research Center, 2025",
    href: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
  },
  {
    figure: "+25–82%",
    line: "click-through lift Google’s own published case studies report for pages that show rich results.",
    source: "Google Search Central",
    href: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data",
  },
  {
    figure: "76%",
    line: "of people who search “near me” visit a business within a day. The map pack is where that visit starts.",
    source: "Google, via Backlinko",
    href: "https://backlinko.com/local-seo-stats",
  },
  {
    figure: "60%",
    line: "better visit-to-order rate at T-Mobile after Core Web Vitals work cut their load time by 42%.",
    source: "web.dev case study",
    href: "https://web.dev/case-studies/t-mobile-case-study",
  },
];

export default function Evidence() {
  return (
    <section id="evidence" className="scroll-mt-20 border-t border-[var(--rule)] px-5 py-20 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHead
            eyebrow="What it is worth"
            title="The numbers behind the invoice."
            sub="Published research, linked at the source. They show the size of the prize for a client's business — not a forecast for yours."
          />
        </Reveal>

        <Stagger className="mt-12 grid gap-px overflow-hidden rounded-[6px] bg-[var(--rule)] shadow-[0_0_0_1px_var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.figure} className="flex flex-col gap-3 bg-[var(--surface)] p-6">
              <span className="font-serif text-[clamp(34px,4vw,46px)] leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                {s.figure}
              </span>
              <p className="m-0 flex-1 text-[14.5px] leading-[1.55] text-[var(--ink-soft)]">{s.line}</p>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 rounded-[3px] text-[11.5px] uppercase tracking-[0.12em] text-[var(--faint)] underline decoration-[var(--rule)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
              >
                {s.source}
                <ArrowUpRight />
              </a>
            </div>
          ))}
        </Stagger>

        <Reveal delay={0.05}>
          <p className="mt-6 max-w-[680px] text-[13px] leading-[1.6] text-[var(--faint)]">
            Every figure above is a third-party study or a company&rsquo;s own published result. Search traffic behaves
            differently in every niche, so the audit is where these numbers get replaced by yours.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
