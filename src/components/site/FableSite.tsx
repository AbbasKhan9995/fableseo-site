"use client";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import GlassLens from "@/components/ui/components/GlassLens";
import FanDeck from "@/components/ui/components/FanDeck";
import PageCurl from "@/components/ui/components/PageCurl";
import Dock from "@/components/ui/components/Dock";
import { Story } from "@/components/site/Story";
import EnquiryForm from "@/components/site/EnquiryForm";
import Services from "@/components/site/Services";
import Evidence from "@/components/site/Evidence";
import Partner from "@/components/site/Partner";
import { CONTEXTUAL, GROUPS, SERVICE_NAMES, SERVICES } from "@/components/site/serviceData";
import { ArrowDownRight, ArrowRight } from "@/components/ui/arrows";
import {
  CtaBand,
  Faq,
  Footer,
  Magnetic,
  Marquee,
  Nav,
  Reveal,
  SectionHead,
  Stagger,
  card,
  scrollToId,
} from "@/components/ui/parts";

const ACCENT = "#a33a1e";
const EMAIL = "hello@fableseo.com";

/* ------------------------------------------------------------------ marks */

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="24.5" height="24.5" rx="2" stroke="var(--ink)" strokeWidth="1.2" />
      <path d="M7 8.6h9.5M7 12.4h6.5" stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="7" y="16.4" width="5.4" height="2.8" fill="var(--accent)" />
    </svg>
  );
}

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <Mark />
      <span className="font-serif text-[21px] leading-none tracking-[-0.02em] text-[var(--ink)]">
        Fable <span className="italic" style={{ color: ACCENT }}>SEO</span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ instruments */

const AUDIT = [
  {
    name: "Crawl",
    color: "#a33a1e",
    note: "Status codes, redirect chains, orphan pages and anything else eating the crawl budget.",
  },
  {
    name: "Indexation",
    color: "#7c3f2c",
    note: "What Google kept, what it left out, and the reason it gave in Search Console.",
  },
  {
    name: "Templates",
    color: "#8a6a3b",
    note: "One page per template: duplicates, thin copy, filters that spawn a thousand near-identical URLs.",
  },
  {
    name: "Speed",
    color: "#2f5d50",
    note: "LCP, INP and CLS measured in the field, with the element responsible for each one.",
  },
  {
    name: "Content",
    color: "#5d5449",
    note: "Which pages earn the clicks they get, and which ones answer a question nobody asks.",
  },
  {
    name: "Links",
    color: "#3a342c",
    note: "Internal links that actually pass equity, and the external links worth earning next.",
  },
];

const TOOLS = [
  { name: "Search Console", short: "GSC", color: "#3a342c", note: "Index, queries, clicks: the ground truth." },
  { name: "Analytics 4", short: "GA4", color: "#c9a27f", note: "Conversions, not just visits." },
  { name: "Screaming Frog", short: "SF", color: "#4b443b", note: "The full crawl." },
  { name: "Ahrefs", short: "AH", color: "#e8d8bd", note: "Link index and competitor gaps." },
  { name: "Semrush", short: "SE", color: "#a33a1e", note: "Keyword and SERP history." },
  { name: "PageSpeed", short: "PSI", color: "#2f5d50", note: "Field and lab Core Web Vitals." },
  { name: "Looker Studio", short: "LS", color: "#efe6d6", note: "The one-page readout." },
  { name: "Sitebulb", short: "SB", color: "#7c3f2c", note: "Crawl audits with an owner per issue." },
];

function BriefFront() {
  return (
    <div className="flex h-full w-full flex-col gap-3 bg-[var(--surface)] p-6">
      <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
        Page brief · Service page
      </span>
      <span className="font-serif text-[21px] leading-[1.15] text-[var(--ink)]">Emergency plumber, Leeds</span>
      <p className="m-0 text-[12.5px] leading-[1.5] text-[var(--muted)]">
        Intent: urgent, local, phone first. The page has to answer price, area and arrival window above the fold, on a
        phone, in under four seconds.
      </p>
      <div className="mt-auto flex items-center justify-between border-t border-[var(--rule-soft)] pt-3 text-[11px] text-[var(--faint)]">
        <span>Turn the corner to read the outline</span>
        <ArrowDownRight />
      </div>
    </div>
  );
}

function BriefBack() {
  return (
    <div className="flex h-full w-full flex-col gap-2 bg-[var(--paper-deep)] p-6">
      <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">Outline, v2</span>
      <span className="font-serif text-[19px] leading-[1.2] text-[var(--ink)]">Same page, rewritten</span>
      <div className="mt-1 flex flex-col gap-2">
        {[
          ["H1", "Emergency plumber in Leeds — out within the hour"],
          ["Lede", "Price, areas covered, arrival window, one tap to call. Sixty words."],
          ["Proof", "Review with postcode, Gas Safe number, photo of the van"],
          ["Sections", "Five common jobs, price ranges, what happens on the call"],
          ["Links", "Services hub, four area pages, one price guide"],
          ["Schema", "LocalBusiness + Service, areaServed in the markup"],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3 border-b border-[var(--rule-soft)] pb-1.5">
            <span className="w-12 flex-none text-[10px] uppercase tracking-[0.12em] text-[var(--faint)]">{k}</span>
            <span className="text-[11.5px] leading-[1.35] text-[var(--ink-soft)]">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function ServiceSheet() {
  return (
    <div className="grid h-full w-full grid-rows-[repeat(12,minmax(0,1fr))] bg-[var(--surface)]">
      {SERVICES.map((s) => (
        <div
          key={s.no}
          className="flex items-baseline gap-2.5 border-b border-[var(--rule-soft)] px-3"
        >
          <span className="w-4 flex-none text-[10px] tabular-nums text-[var(--faint)]">{s.no}</span>
          <span className="truncate font-serif text-[12px] leading-[1.1] text-[var(--ink)]">{s.name}</span>
          <span className="ml-auto flex-none text-[9.5px] uppercase tracking-[0.12em] text-[var(--faint)]">
            {GROUPS[s.group].title}
          </span>
        </div>
      ))}
      <div className="flex items-baseline gap-2.5 border-b border-[var(--rule-soft)] px-3">
        <span className="w-4 flex-none text-[10px] leading-none text-[var(--accent)]">+</span>
        <span className="font-serif text-[12px] leading-[1.1] text-[var(--accent)]">Link building</span>
        <span className="ml-auto text-[9.5px] uppercase tracking-[0.12em] text-[var(--accent)]">Partners</span>
      </div>
    </div>
  );
}

const sheetFrame =
  "relative overflow-hidden rounded-[6px] bg-[var(--surface)] shadow-[0_0_0_1px_var(--rule),0_24px_60px_-34px_rgba(27,24,21,.45)]";

function Hero() {
  return (
    <section className="px-5 pb-12 pt-8 md:pb-16 md:pt-14">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
          <div className="flex flex-col gap-5">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
              Freelance SEO · fableseo.com
            </span>
            <h1 className="m-0 max-w-[720px] text-[clamp(40px,6.2vw,76px)] leading-[0.98] tracking-[-0.025em] text-[var(--ink)]">
              Search growth, told in <span className="italic" style={{ color: ACCENT }}>plain English</span>.
            </h1>
            <p className="m-0 max-w-[560px] text-[16.5px] leading-[1.6] text-[var(--muted)]">
              Eleven services, run in an order that makes sense: find what is broken, aim at the queries that pay,
              write the page that deserves the click, then earn the reach. For independent brands that would rather
              understand the work than be sold a dashboard.
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Magnetic
                onClick={() => scrollToId("services")}
                className="h-11 bg-[var(--ink)] px-5 text-[13.5px] text-[var(--paper)] hover:bg-[var(--accent)]"
              >
                See the eleven services
              </Magnetic>
              <button
                type="button"
                onClick={() => scrollToId("enquiry")}
                className="h-11 cursor-pointer rounded-[3px] px-1 text-[13.5px] text-[var(--ink)] underline decoration-[var(--accent)] decoration-1 underline-offset-4 outline-none transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                Book the audit
              </button>
            </div>
            <p className="m-0 mt-2 text-[12.5px] leading-[1.6] text-[var(--faint)]">
              Two brands at a time · No twelve-month lock-in · Every finding explained in a sentence you can repeat to
              your team.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="relative mx-auto hidden w-full max-w-[520px] md:block" aria-hidden="true">
              <GlassLens width={520} height={300} zoom={1.5} autoplay label="Magnifying glass. Drag it across the service index.">
                <ServiceSheet />
              </GlassLens>
            </div>
            <div className={`${sheetFrame} mx-auto h-[300px] w-full max-w-[330px] md:hidden`} aria-hidden="true">
              <ServiceSheet />
            </div>
            <p className="m-0 text-center text-[11.5px] leading-[1.5] text-[var(--faint)]">
              The index: all eleven services. Drag the lens to read it.
            </p>
          </div>
        </div>

        <div className="mt-12 border-y border-[var(--rule)] py-3.5">
          <Marquee items={SERVICE_NAMES} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ approach */

function ApproachSection() {
  return (
    <section id="approach" className="scroll-mt-20 border-t border-[var(--rule)] px-5 py-20 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHead
            eyebrow="How the work runs"
            title="Read the site, write the page, measure it."
            sub="Three acts, in this order, whichever services you book. The audit sets the order of everything that follows."
          />
        </Reveal>
        <div className="mt-12">
          <Story
            accent={ACCENT}
            steps={[
              {
                kicker: "Act one · Audit and plan",
                title: "Read the site before touching it.",
                body:
                  "A crawl, a Search Console read and a template-by-template index check. Findings arrive as a priority table: what to fix first, who owns it, and the effect I expect it to have. Nothing is rewritten until that table is agreed.",
                visual: (
                  <figure className="m-0 flex w-full max-w-[520px] flex-col gap-4">
                    <div className="rounded-[6px] bg-[var(--surface)] p-5 shadow-[0_0_0_1px_var(--rule)]">
                      <FanDeck tabs={AUDIT} />
                    </div>
                    <figcaption className="text-[12.5px] text-[var(--muted)]">
                      Six chapters of a Fable SEO audit. Pick a tab to read what gets checked.
                    </figcaption>
                  </figure>
                ),
              },
              {
                kicker: "Act two · Weeks two to four",
                title: "Write the page, then earn its links.",
                body:
                  "Rewrites start with the promise the page makes, then the outline, then the internal links. You get a brief you can argue with, not a spreadsheet of terms to sprinkle. Off-page work runs in parallel through Contextual Domain.",
                visual: (
                  <figure className="m-0 flex w-full max-w-[460px] flex-col gap-4">
                    <PageCurl width={400} height={280} front={<BriefFront />} back={<BriefBack />} autoplay />
                    <figcaption className="pl-1 text-[12.5px] text-[var(--muted)]">
                      A working brief. Drag the corner to read the outline underneath.
                    </figcaption>
                  </figure>
                ),
              },
              {
                kicker: "Act three · Every month after",
                title: "Measure it, then say what is next.",
                body:
                  "Search Console, analytics and the crawl are read together, so a change in traffic has a reason attached. The monthly readout is one page: what moved, what it was worth, and the next three moves in order.",
                visual: (
                  <figure className="m-0 flex w-full max-w-[460px] flex-col gap-4">
                    <Dock apps={TOOLS} />
                    <figcaption className="text-[12.5px] text-[var(--muted)]">
                      The shelf it runs on: one crawl, four data sources, one workbook, one readout.
                    </figcaption>
                  </figure>
                ),
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ pricing */

const PLANS = [
  {
    name: "Diagnostic",
    when: "Two weeks · fixed fee",
    lead: "The place nearly every engagement starts.",
    points: [
      "Full site audit and index read, template by template",
      "A priority table: fix first, fix next, leave",
      "Ninety-minute walkthrough, recorded",
      "A 90-day plan you can run yourself if you want to",
    ],
  },
  {
    name: "Growth retainer",
    when: "Monthly · three-month minimum",
    lead: "Audit findings become a rolling programme.",
    points: [
      "Fixes shipped with your developers, checked after launch",
      "Content briefs and written pages, one or two a month",
      "Local, schema and AI-search work added where they pay",
      "One-page monthly readout with the next three moves",
    ],
  },
  {
    name: "Project",
    when: "Per project",
    lead: "For a move, a replatform or a launch.",
    points: [
      "Technical build: redirects, URL map, hreflang, canonicals",
      "Pre-launch checklist and a staging crawl",
      "Two fortnightly checks after go-live",
      "Handover notes your team can keep",
    ],
  },
];

function PricingSection({ onPick }: { onPick: (name: string) => void }) {
  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-t border-[var(--rule)] bg-[var(--paper-deep)] px-5 py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHead
            eyebrow="How to work together"
            title="Three ways in. No lock-in you cannot leave."
            sub="Fees are quoted per scope in a one-page letter after the audit call — so you pay for your site, not a package."
          />
        </Reveal>
        <Stagger className="mt-12 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <article key={p.name} className={`${card} flex flex-col gap-5 p-6`}>
              <div className="flex flex-col gap-2">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">{p.when}</span>
                <h3 className="m-0 text-[26px] leading-[1.1] text-[var(--ink)]">{p.name}</h3>
                <p className="m-0 text-[14px] leading-[1.5] text-[var(--muted)]">{p.lead}</p>
              </div>
              <ul className="m-0 flex flex-1 list-none flex-col gap-2.5 border-t border-[var(--rule-soft)] p-0 pt-5">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-3 text-[14px] leading-[1.5] text-[var(--ink-soft)]">
                    <span className="mt-[7px] h-[5px] w-[5px] flex-none rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    {pt}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onPick(p.name)}
                className="flex h-11 w-full cursor-pointer items-center justify-between rounded-[4px] bg-[var(--ink)] px-4 text-[13px] text-[var(--paper)] outline-none transition-colors hover:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Start here
                <ArrowRight />
              </button>
            </article>
          ))}
        </Stagger>
        <Reveal delay={0.05}>
          <p className="mt-6 max-w-[640px] text-[13px] leading-[1.6] text-[var(--faint)]">
            If the audit says you do not need a retainer yet, I will say so and hand over the plan. A first call is
            thirty minutes and free.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ enquiry */

function EnquirySection({ pick }: { pick: string | null }) {
  return (
    <section id="enquiry" className="scroll-mt-20 border-t border-[var(--rule)] px-5 py-20 md:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
        <Reveal>
          <div className="flex flex-col gap-6">
            <SectionHead
              eyebrow="A first note"
              title="Tell me what stopped growing."
              sub="Two sentences are plenty. I read the site before replying, and you get an honest yes, no, or not-yet within two working days."
            />
            <div className="flex flex-col gap-3 border-t border-[var(--rule)] pt-5">
              <span className="text-[10.5px] uppercase tracking-[0.18em] text-[var(--faint)]">
                Helpful, not required
              </span>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {[
                  "The site, and the page you are proudest of.",
                  "Twelve months of Search Console exports, if they exist.",
                  "What changed before the traffic did.",
                ].map((t) => (
                  <li key={t} className="flex gap-3 text-[14.5px] leading-[1.5] text-[var(--ink-soft)]">
                    <span className="mt-2 h-1 w-1 flex-none rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <p className="m-0 text-[13px] leading-[1.6] text-[var(--faint)]">
              Nothing here is shared, sold or added to a list. If I cannot help, I will say so and point you at
              somebody who can.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <EnquiryForm engagement={pick} />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ faq */

const FAQ = [
  {
    q: "How long before anything moves?",
    a: "Indexing fixes and rewritten titles can show in two to six weeks. A content and links programme is measured in quarters. The audit gives you a realistic window for your site, not a promise at the pitch.",
  },
  {
    q: "Do you guarantee rankings?",
    a: "No, and be careful with anyone who does — Google's own documentation says no one can guarantee a position. What is guaranteed is the work: what gets fixed, by when, and how it will be measured.",
  },
  {
    q: "What is GEO SEO, and is it different from SEO?",
    a: "GEO is generative engine optimisation: being named and cited inside AI answers, on AI Overviews, ChatGPT or Perplexity. The same fundamentals do most of the job — clear entities, structured data, sourced writing — aimed at a surface that summarises instead of linking.",
  },
  {
    q: "Do you write the content yourself?",
    a: "Yes, service pages and articles, or I brief your writer. Either way the outline, the proof and the internal links are mine to get right.",
  },
  {
    q: "Who handles link building and press?",
    a: "Contextual Domain, the placement catalogue linked above: guest posts, link insertions, editorial placements and press releases, with the site and its metrics visible before anything is ordered.",
  },
  {
    q: "What do you need from me to start?",
    a: "Search Console and analytics access, a developer I can talk to, and one person who can approve copy. That is usually enough to begin within a week.",
  },
];

function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-[var(--rule)] px-5 py-20 md:py-24">
      <div className="mx-auto grid max-w-[1180px] gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <Reveal>
          <SectionHead
            eyebrow="Before you write"
            title="The questions everyone asks first."
            sub="If yours is not here, put it in the note — I answer every one."
          />
        </Reveal>
        <Reveal delay={0.06}>
          <Faq items={FAQ} />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

export default function FableSite() {
  const [pick, setPick] = useState<string | null>(null);

  const goEnquiry = () => scrollToId("enquiry");
  const pickService = (name: string) => {
    setPick(name);
    scrollToId("enquiry");
  };

  return (
    <MotionConfig reducedMotion="user">
      <Nav
        mark={<Mark />}
        brand={
          <span className="font-serif text-[21px] leading-none tracking-[-0.02em] text-[var(--ink)]">
            Fable <span className="italic" style={{ color: ACCENT }}>SEO</span>
          </span>
        }
        links={[
          { label: "Services", id: "services" },
          { label: "Approach", id: "approach" },
          { label: "Evidence", id: "evidence" },
          { label: "Pricing", id: "pricing" },
        ]}
        ctaLabel="Book the audit"
        onCta={goEnquiry}
      />

      <main>
        <Hero />
        <Services onPick={pickService} />
        <Evidence />
        <ApproachSection />
        <PricingSection onPick={pickService} />
        <Partner />
        <EnquirySection pick={pick} />
        <FaqSection />
        <CtaBand
          eyebrow="One consultant, two brands"
          title="Start with the audit. Decide the rest after."
          body="Two weeks, a priority table, and a 90-day plan you can run without me. If the audit says you do not need a retainer yet, I will say that too."
          ctaLabel="Book the audit"
          onCta={goEnquiry}
          secondaryLabel="Read the eleven services"
          onSecondary={() => scrollToId("services")}
        />
      </main>

      <Footer
        brand={<Wordmark />}
        tagline="Fable SEO is one independent search consultant working with a handful of brands a year across the eleven services above: audit, technical, content, local, schema and the AI-search work that follows."
        columns={[
          {
            title: "Sections",
            links: [
              { label: "The eleven services", id: "services" },
              { label: "Approach", id: "approach" },
              { label: "Evidence", id: "evidence" },
              { label: "Pricing", id: "pricing" },
            ],
          },
          {
            title: "Elsewhere",
            links: [
              { label: "Contextual Domain", href: CONTEXTUAL },
              { label: "Link building & press", href: CONTEXTUAL },
              { label: "Questions", id: "faq" },
              { label: "A first note", id: "enquiry" },
            ],
          },
        ]}
        email={EMAIL}
        site="fableseo.com"
      />
    </MotionConfig>
  );
}
