"use client";

import dynamic from "next/dynamic";
import { useState, type CSSProperties } from "react";
import { ArrowDown, ArrowRight, Check, Sparkles } from "lucide-react";
import { ConceptFooter } from "@/components/concept-footer";
import { ConceptIndex } from "@/components/concept-index";
import { ConceptNav } from "@/components/concept-nav";
import { PreviewCta } from "@/components/preview-cta";
import { PreviewDock } from "@/components/preview-dock";
import { Reveal } from "@/components/reveal";
import { afterglow, concepts } from "@/lib/preview-fixtures";

const BloomScene = dynamic(() => import("./BloomScene"), {
  ssr: false,
  loading: () => (
    <div
      className="afterglow-stage scene-skeleton"
      role="status"
      aria-label="Loading the 3D authority bloom"
    >
      <span className="scene-skeleton-ring" aria-hidden />
      <span className="scene-skeleton-dot" aria-hidden />
      <span className="scene-skeleton-label">Opening the bloom…</span>
    </div>
  ),
});

const MAX_WEEK = 12;

const PHASE_ANCHOR = afterglow.phases[0].week;

function weekMetrics(week: number) {
  const p = week / MAX_WEEK;
  return {
    shareOfVoice: Math.round(8 + 26 * p),
    nonBrandClicks: Math.round(74 * p),
    aiCitations: Math.round(2 + 29 * p),
  };
}

export function AfterglowPage() {
  const [week, setWeek] = useState(8);
  const [openFaq, setOpenFaq] = useState(0);
  const nextConcept = concepts[0];
  const metrics = weekMetrics(week);
  const progress = Math.round((week / MAX_WEEK) * 100);
  const activePhase =
    [...afterglow.phases].reverse().find((item) => week >= item.week) ??
    afterglow.phases[0];

  return (
    <div className="concept concept--afterglow">
      <ConceptNav
        links={afterglow.navLinks}
        previewLabel={afterglow.previewLabel}
        ctaLabel={afterglow.ctaLabel}
        nextHref={nextConcept.slug}
        nextLabel={`Back to the lead concept: ${nextConcept.name}`}
      />

      <main id="main-content">
        <section className="afterglow-hero" aria-labelledby="afterglow-title">
          <div className="shell afterglow-hero-grid">
            <div className="afterglow-copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  FableSEO · Authority in bloom
                </p>
              </Reveal>
              <Reveal delay={70}>
                <h1 id="afterglow-title" className="display afterglow-title">
                  Be the answer they <em>remember.</em>
                </h1>
              </Reveal>
              <Reveal delay={130}>
                <p className="lede afterglow-lede">
                  Rankings can be rented for a season. Authority compounds. We
                  grow search presence like a slow bloom: the right root pages,
                  one recognisable story, and a citation trail that keeps
                  opening long after the launch post fades.
                </p>
              </Reveal>
              <Reveal delay={190}>
                <div className="afterglow-actions">
                  <PreviewCta
                    label={afterglow.ctaLabel}
                    className="btn btn--primary btn--lg"
                    nextHref={nextConcept.slug}
                    nextLabel={`Back to the lead concept: ${nextConcept.name}`}
                  />
                  <a href="#bloom" className="btn btn--ghost btn--lg">
                    See the bloom week by week
                    <ArrowDown size={17} strokeWidth={1.8} aria-hidden />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={250}>
                <dl className="afterglow-hero-stats">
                  <div className="afterglow-hero-stat">
                    <dt>AI answer citations</dt>
                    <dd className="tabular">31</dd>
                  </div>
                  <div className="afterglow-hero-stat">
                    <dt>Non-brand sessions</dt>
                    <dd className="tabular">+74%</dd>
                  </div>
                  <div className="afterglow-hero-stat">
                    <dt>Average order value</dt>
                    <dd className="tabular">+18%</dd>
                  </div>
                </dl>
              </Reveal>
            </div>

            <Reveal className="afterglow-stage-wrap" delay={120}>
              <BloomScene week={week} />

              <div
                className="bloom-control"
                role="group"
                aria-label="Twelve-week bloom model"
              >
                <div className="bloom-control-head">
                  <label className="bloom-control-label" htmlFor="bloom-week">
                    Bloom week
                  </label>
                  <output className="bloom-week-output tabular" htmlFor="bloom-week">
                    Week {String(week).padStart(2, "0")} / {MAX_WEEK}
                  </output>
                </div>
                <input
                  id="bloom-week"
                  className="bloom-range"
                  type="range"
                  min={PHASE_ANCHOR}
                  max={MAX_WEEK}
                  step={1}
                  value={week}
                  onChange={(event) => setWeek(Number(event.target.value))}
                  style={{ "--fill": `${progress}%` } as CSSProperties}
                  aria-valuetext={`Week ${week} of ${MAX_WEEK}, ${activePhase.label}`}
                />
                <div className="bloom-range-scale" aria-hidden>
                  {afterglow.phases.map((phase) => (
                    <span key={phase.id}>{phase.label}</span>
                  ))}
                </div>
                <dl className="bloom-readout">
                  <div className="bloom-readout-item">
                    <dt>Share of voice</dt>
                    <dd className="tabular">{metrics.shareOfVoice}%</dd>
                  </div>
                  <div className="bloom-readout-item">
                    <dt>Non-brand clicks</dt>
                    <dd className="tabular">+{metrics.nonBrandClicks}%</dd>
                  </div>
                  <div className="bloom-readout-item">
                    <dt>AI citations</dt>
                    <dd className="tabular">{metrics.aiCitations}</dd>
                  </div>
                </dl>
              </div>

              <p className="stage-caption">
                <span>Drag the bloom to turn it</span>
                <span>Sample 12-week model · illustrative figures</span>
              </p>
            </Reveal>
          </div>
        </section>

        <section
          id="philosophy"
          className="section afterglow-philosophy"
          aria-labelledby="afterglow-philosophy-title"
        >
          <div className="shell">
            <div className="afterglow-section-head">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Philosophy
                </p>
                <h2 id="afterglow-philosophy-title" className="display">
                  Search that reads like <em>a point of view.</em>
                </h2>
              </Reveal>
              <Reveal delay={80}>
                <p className="lede afterglow-section-lede">
                  Most SEO reads like a spreadsheet with a blog attached. The
                  brands people remember sound like one voice across every
                  surface: search results, comparisons and AI answers.
                </p>
              </Reveal>
            </div>

            <ol className="philosophy-list">
              {afterglow.principles.map((principle, index) => (
                <Reveal
                  key={principle.index}
                  as="li"
                  className="philosophy-row"
                  delay={index * 70}
                >
                  <span className="philosophy-index" aria-hidden>
                    {principle.index}
                  </span>
                  <h3 className="philosophy-title">{principle.title}</h3>
                  <p className="philosophy-body">{principle.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="bloom"
          className="section afterglow-bloom"
          aria-labelledby="afterglow-bloom-title"
        >
          <div className="shell">
            <div className="afterglow-section-head">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  The twelve-week bloom
                </p>
                <h2 id="afterglow-bloom-title" className="display">
                  Four phases, <em>one story opening.</em>
                </h2>
              </Reveal>
              <Reveal delay={80}>
                <p className="lede afterglow-section-lede">
                  Tap a phase to move the model. Each one has a clear output,
                  so you always know what the sprint produced.
                </p>
              </Reveal>
            </div>

            <div className="phase-grid" role="group" aria-label="Bloom phases">
              {afterglow.phases.map((phase, index) => {
                const active = phase.id === activePhase.id;
                return (
                  <Reveal key={phase.id} delay={index * 60}>
                    <button
                      type="button"
                      className="phase-card"
                      aria-pressed={active}
                      onClick={() => setWeek(phase.week)}
                    >
                      <span className="phase-card-top">
                        <span className="phase-card-week">Week {phase.week}</span>
                        <span className="phase-card-dot" aria-hidden />
                      </span>
                      <span className="phase-card-label">{phase.label}</span>
                      <span className="phase-card-range">{phase.title}</span>
                      <span className="phase-card-body">{phase.body}</span>
                    </button>
                  </Reveal>
                );
              })}
            </div>
            <p className="sample-note phase-note">
              Week markers are illustrative of the Afterglow engagement model.
            </p>
          </div>
        </section>

        <section
          id="work"
          className="section afterglow-work"
          aria-labelledby="afterglow-work-title"
        >
          <div className="shell afterglow-work-grid">
            <Reveal className="afterglow-quote">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden />
                In their words
              </p>
              <h2 id="afterglow-work-title" className="display afterglow-quote-title">
                From paraphrase to <em>preferred source.</em>
              </h2>
              <blockquote className="quote-block">
                <p>“{afterglow.quote.text}”</p>
                <footer className="quote-footer">
                  <span className="quote-avatar" aria-hidden>
                    {afterglow.quote.person
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <span className="quote-name">{afterglow.quote.person}</span>
                    <span className="quote-role">{afterglow.quote.title}</span>
                  </span>
                </footer>
              </blockquote>
            </Reveal>

            <Reveal className="afterglow-quote-panel" delay={90}>
              <div className="quote-panel-head">
                <div>
                  <p className="quote-client">{afterglow.quote.client}</p>
                  <p className="quote-role">{afterglow.quote.role}</p>
                </div>
                <span className="chip chip--accent">
                  <Sparkles size={13} strokeWidth={1.8} aria-hidden />
                  12 weeks
                </span>
              </div>
              <dl className="quote-metrics">
                {afterglow.quote.metrics.map((metric) => (
                  <div key={metric.label} className="quote-metric">
                    <dt>{metric.label}</dt>
                    <dd className="tabular">{metric.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="sample-note">
                Illustrative figures and sample client story for this design
                preview.
              </p>
            </Reveal>
          </div>
        </section>

        <section
          className="section afterglow-engagements"
          aria-labelledby="afterglow-engagements-title"
        >
          <div className="shell">
            <div className="afterglow-section-head">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Ways to work together
                </p>
                <h2 id="afterglow-engagements-title" className="display">
                  Two shapes of <em>partnership.</em>
                </h2>
              </Reveal>
              <Reveal delay={80}>
                <p className="lede afterglow-section-lede">
                  Both include the bloom model, a named strategist and a
                  weekly review you can actually sit through.
                </p>
              </Reveal>
            </div>

            <div className="engagement-grid">
              {afterglow.engagements.map((engagement, index) => (
                <Reveal
                  key={engagement.title}
                  className="engagement-card"
                  delay={index * 80}
                >
                  <div className="engagement-head">
                    <h3 className="engagement-title">{engagement.title}</h3>
                    <span className="chip">{engagement.duration}</span>
                  </div>
                  <p className="engagement-body">{engagement.body}</p>
                  <ul className="engagement-list">
                    {engagement.includes.map((item) => (
                      <li key={item}>
                        <Check size={16} strokeWidth={2} aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <PreviewCta
                    label={afterglow.ctaLabel}
                    className="btn btn--ghost engagement-cta"
                    nextHref={nextConcept.slug}
                    nextLabel={`Back to the lead concept: ${nextConcept.name}`}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section
          id="faq"
          className="section afterglow-faq"
          aria-labelledby="afterglow-faq-title"
        >
          <div className="shell afterglow-faq-grid">
            <Reveal className="afterglow-faq-intro">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden />
                Questions
              </p>
              <h2 id="afterglow-faq-title" className="display">
                Before you <em>plant anything.</em>
              </h2>
              <p className="lede">
                Honest answers on who Afterglow suits and how it is measured.
              </p>
            </Reveal>

            <Reveal className="afterglow-faq-list" delay={80}>
              {afterglow.faqs.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <details
                    key={item.q}
                    open={isOpen}
                    onToggle={(event) => {
                      const nowOpen = event.currentTarget.open;
                      setOpenFaq((current) =>
                        nowOpen ? index : current === index ? -1 : current,
                      );
                    }}
                  >
                    <summary>
                      <span>{item.q}</span>
                      <span className="faq-plus" aria-hidden />
                    </summary>
                    {isOpen ? <p>{item.a}</p> : null}
                  </details>
                );
              })}
            </Reveal>
          </div>
        </section>

        <section
          className="section afterglow-final"
          aria-labelledby="afterglow-final-title"
        >
          <div className="shell">
            <div className="afterglow-final-inner">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Next step
                </p>
                <h2 id="afterglow-final-title" className="display afterglow-final-title">
                  Give your brand something worth <em>quoting.</em>
                </h2>
                <p className="lede afterglow-final-lede">
                  Tell us the offer you want people to remember. We will show
                  you what twelve weeks of bloom could look like for it.
                </p>
              </Reveal>
              <Reveal className="afterglow-final-actions" delay={80}>
                <PreviewCta
                  label={afterglow.ctaLabel}
                  className="btn btn--primary btn--lg"
                  nextHref={nextConcept.slug}
                  nextLabel={`Back to the lead concept: ${nextConcept.name}`}
                />
                <a href="#bloom" className="btn btn--ghost btn--lg">
                  Replay the twelve weeks
                  <ArrowRight size={17} strokeWidth={1.8} aria-hidden />
                </a>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <ConceptIndex current="/afterglow" />
      <ConceptFooter />
      <PreviewDock current="/afterglow" />
    </div>
  );
}
