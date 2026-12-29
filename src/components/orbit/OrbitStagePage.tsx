"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { ConceptFooter } from "@/components/concept-footer";
import { ConceptNav } from "@/components/concept-nav";
import { Reveal } from "@/components/reveal";
import { orbit } from "@/lib/preview-fixtures";
import type { OrbitMode } from "./OrbitScene";

const OrbitScene = dynamic(() => import("./OrbitScene"), {
  ssr: false,
  loading: () => (
    <div className="orbit-stage scene-skeleton" role="status" aria-label="Loading the 3D orbit model">
      <span className="scene-skeleton-ring" aria-hidden />
      <span className="scene-skeleton-dot" aria-hidden />
      <span className="scene-skeleton-label">Rendering orbit…</span>
    </div>
  ),
});

type SignalId = (typeof orbit.signals)[number]["id"];

function buildChart(values: number[], invert: boolean) {
  const width = 520;
  const height = 220;
  const padX = 14;
  const padY = 20;
  const shape = invert ? values.map((value) => -value) : values;
  const min = Math.min(...shape);
  const max = Math.max(...shape);
  const span = max - min || 1;
  const points = shape.map((value, index) => ({
    x: padX + (index / (shape.length - 1)) * (width - padX * 2),
    y: height - padY - ((value - min) / span) * (height - padY * 2),
  }));
  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L ${width - padX} ${height - padY} L ${padX} ${height - padY} Z`;
  return { line, area, points };
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export function OrbitStagePage() {
  const [week,setWeek] = useState(12);
  const slogan = useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    const words=slogan.current?.querySelectorAll("span");
    if(!words || !window.IntersectionObserver) return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){
          const el=entry.target as HTMLElement;
          el.classList.add("lit");
          observer.unobserve(el);
        }
      }
    },{rootMargin:"0px 0px -15% 0px"});
    words.forEach(word=>observer.observe(word));
    return ()=>observer.disconnect();
  },[]);
  const [mode, setMode] = useState<OrbitMode>("all");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeSignalId: SignalId = mode === "all" ? "ranks" : mode;
  const activeSignal =
    orbit.signals.find((signal) => signal.id === activeSignalId) ?? orbit.signals[0];
  const chart = useMemo(
    () => buildChart(activeSignal.chart, activeSignal.id === "ranks"),
    [activeSignal],
  );
  const chartStart = activeSignal.chart[0];
  const chartEnd = activeSignal.chart[activeSignal.chart.length - 1];

  const selectSignal = (id: SignalId) => setMode(id);

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % orbit.signals.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + orbit.signals.length) % orbit.signals.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = orbit.signals.length - 1;
    }
    const nextSignal = orbit.signals[nextIndex];
    selectSignal(nextSignal.id);
    tabRefs.current[nextSignal.id]?.focus();
  };

  return (
    <div className="concept concept--orbit">
      <ConceptNav
        links={orbit.navLinks}
        ctaLabel={orbit.ctaLabel}
        ctaHref={orbit.ctaHref}
      />

      <main id="main-content">
        <section className="orbit-hero" aria-labelledby="orbit-title">
          <div className="shell orbit-hero-grid">
            <div className="orbit-copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Technical SEO & content strategy
                </p>
              </Reveal>
              <Reveal delay={70}>
                <h1 id="orbit-title" className="display orbit-title">
                  See where your <em>rankings move.</em>
                </h1>
              </Reveal>
              <Reveal delay={130}>
                <p className="lede orbit-lede">
                  FableSEO helps you spot pages Google misses, track topics gaining ground and decide what to publish next.</p>
              </Reveal>
              <Reveal delay={190}>
                <div className="orbit-actions">
                  <a
                    href={orbit.ctaHref}
                    className="btn btn--primary btn--lg"
                  >
                    {orbit.ctaLabel}
                  </a>
                  <a href="#signals" className="btn btn--ghost btn--lg">
                    Explore the model
                    <ArrowDown size={17} strokeWidth={1.8} aria-hidden />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={250}>
                <p className="sample-label">Sample outcomes · Week 12</p><dl className="orbit-hero-stats">
                  {orbit.heroStats.map((stat) => (
                    <div key={stat.label} className="orbit-hero-stat">
                      <dt className="stat-label">{stat.label}</dt>
                      <dd className="stat-value tabular">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>

            <Reveal className="orbit-stage-wrap" delay={120}>
              <OrbitScene mode={mode} onModeChange={setMode} />
              <p className="stage-caption">
                <span>Interactive model · 18 clusters</span>
                <span>Illustrative data</span>
              </p>
            </Reveal>
          </div>
        </section>

        <section
          id="signals"
          className="section orbit-explorer-section"
          aria-labelledby="signals-title"
        >
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="orbit-section-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Signal explorer
                </p>
                <h2 id="signals-title" className="display">
                  What changed <em>this week?</em>
                </h2>
              </div>
              <p className="lede">
                Choose a signal, then move the slider to compare weekly rankings, index coverage and publishing pace.</p>
            </div>

            <div className="orbit-explorer">
              <div
                className="signal-tabs"
                role="tablist"
                aria-label="Search signals"
              >
                {orbit.signals.map((signal, index) => {
                  const selected = signal.id === activeSignalId;
                  return (
                    <button
                      key={signal.id}
                      ref={(node) => {
                        tabRefs.current[signal.id] = node;
                      }}
                      type="button"
                      role="tab"
                      id={`signal-tab-${signal.id}`}
                      aria-selected={selected}
                      aria-controls={`signal-panel-${signal.id}`}
                      tabIndex={selected ? 0 : -1}
                      className="signal-tab"
                      onClick={() => selectSignal(signal.id)}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                    >
                      <span className="signal-tab-index">0{index + 1}</span>
                      <span className="signal-tab-label">{signal.tab}</span>
                      <span className="signal-tab-metric tabular">
                        {signal.metric}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="signal-panels">
                {orbit.signals.map((signal) => {
                  const selected = signal.id === activeSignalId;
                  return (
                    <div
                      key={signal.id}
                      id={`signal-panel-${signal.id}`}
                      role="tabpanel"
                      aria-labelledby={`signal-tab-${signal.id}`}
                      className="signal-panel"
                      hidden={!selected}
                    >
                      <div className="signal-summary">
                        <p className="signal-kicker">{signal.title}</p>
                        <p className="metric tabular">{signal.metric}</p>
                        <p className="metric-label">{signal.metricLabel}</p>
                        <p className="signal-body">{signal.body}</p>
                        <ul className="signal-points">
                          {signal.points.map((point) => (
                            <li key={point}>
                              <Check size={16} strokeWidth={2} aria-hidden />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="chart-card">
                        <div className="chart-head">
                          <span>Twelve-week shape</span>
                          <span className="chip chip--accent">Projection</span>
                        </div>
                        <svg
                          viewBox="0 0 520 220"
                          className="chart-svg"
                          role="img"
                          aria-label={`${signal.chartLabel}: moves from ${chartStart} in week one to ${chartEnd} in week twelve.`}
                        >
                          {[0.2, 0.5, 0.8].map((ratio) => (
                            <line
                              key={ratio}
                              x1="14"
                              x2="506"
                              y1={20 + ratio * 180}
                              y2={20 + ratio * 180}
                              stroke="currentColor"
                              strokeOpacity="0.1"
                              strokeDasharray="3 7"
                            />
                          ))}
                          <path d={chart.area} className="chart-area" />
                          <path
                            d={chart.line}
                            className="chart-line"
                            pathLength="1"
                          />
                          {chart.points.map((point, index) =>
                            index === chart.points.length - 1 ? (
                              <g key={index}>
                                <circle
                                  cx={point.x}
                                  cy={point.y}
                                  r="11"
                                  fill="var(--accent)"
                                  fillOpacity="0.18"
                                />
                                <circle
                                  cx={point.x}
                                  cy={point.y}
                                  r="5"
                                  fill="var(--accent)"
                                />
                              </g>
                            ) : null,
                          )}
                        <line x1={chart.points[week-1].x} x2={chart.points[week-1].x} y1="10" y2="210" stroke="currentColor" strokeDasharray="4 6" opacity=".55"/>
                          <circle cx={chart.points[week-1].x} cy={chart.points[week-1].y} r="7" fill="var(--accent)" stroke="var(--bg)" strokeWidth="3"/>
                        </svg>
                        <label className="week-control">
                          <span>Week {week} of 12</span>
                          <strong>{activeSignal.chart[week-1]}{signal.id==="crawl"?"%":signal.id==="velocity"?" pages / month":" avg. rank"}</strong>
                          <input type="range" min="1" max="12" value={week} aria-label="Projection week" aria-valuetext={week+" of 12, "+activeSignal.chart[week-1]+" "+signal.chartLabel} onChange={e=>setWeek(Number(e.target.value))}/>
                        </label>
                        <div className="chart-foot">
                          <span>Week 01 · {chartStart}</span>
                          <span>{signal.chartLabel}</span>
                          <span>Week 12 · {chartEnd}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          className="orbit-statband section--tight"
          aria-label="Twelve-week targets"
        >
          <div className="shell">
            <dl className="stat-band">
              {orbit.modelStats.map((stat) => (
                <div key={stat.label} className="stat-band-item">
                  <dt>{stat.label}</dt>
                  <dd className="tabular">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <p className="statband-note">
              Model projection. Real targets are set from your crawl, Search
              Console and CRM baseline in week two.
            </p>
          </div>
        </section>

        <p className="shell statement" ref={slogan}>
          {["See","what","changed.","Know","what","to","fix."].map((word,i)=>
            <span key={i} style={{transitionDelay:(i*80)+"ms"}}>{i===3 && <br/>}{word}{" "}</span>)}
        </p>
        <section id="model" className="section orbit-model" aria-labelledby="model-title">
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="orbit-section-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  The twelve-week run
                </p>
                <h2 id="model-title" className="display">
                  A twelve-week run, <em>not a ninety-day guess.</em>
                </h2>
              </div>
              <p className="lede">
                Every phase has a deliverable you can inspect. If a week does
                not change the model, it does not count as progress.
              </p>
            </div>

            <ol className="timeline-grid">
              {orbit.phases.map((phase, index) => (
                <Reveal
                  as="li"
                  key={phase.title}
                  delay={index * 70}
                  className="timeline-item"
                >
                  <span className="timeline-number" aria-hidden>
                    0{index + 1}
                  </span>
                  <p className="timeline-weeks">{phase.weeks}</p>
                  <h3 className="timeline-title">{phase.title}</h3>
                  <p className="timeline-body">{phase.body}</p>
                  <div className="timeline-chips">
                    {phase.chips.map((chip) => (
                      <span key={chip} className="chip">
                        {chip}
                      </span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section id="proof" className="section orbit-proof" aria-labelledby="proof-title">
          <div className="shell">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden />
                Illustrative case study · Fictional client
              </p>
              <h2 id="proof-title" className="display">
                How to read <em>the results.</em>
              </h2>
            </div>

            <div className="case-grid">
              <Reveal className="case-copy">
                <blockquote className="case-quote">
                  “{orbit.caseStudy.quote}”
                </blockquote>
                <div className="case-person">
                  <span className="case-avatar" aria-hidden>
                    {initials(orbit.caseStudy.person)}
                  </span>
                  <div>
                    <p className="case-person-name">{orbit.caseStudy.person}</p>
                    <p className="case-person-title">
                      {orbit.caseStudy.title}
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal className="case-panel" delay={90}>
                <div className="case-panel-head">
                  <div>
                    <p className="case-client">{orbit.caseStudy.client}</p>
                    <p className="case-role">{orbit.caseStudy.role}</p>
                  </div>
                  <span className="chip chip--accent">12 weeks</span>
                </div>
                <dl className="case-metrics">
                  {orbit.caseStudy.metrics.map((metric) => (
                    <div key={metric.label} className="case-metric">
                      <dt>{metric.label}</dt>
                      <dd className="tabular">{metric.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="sample-note">
                  Illustrative model output, not a client result. Your numbers
                  come from your own baseline.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="faq" className="section orbit-faq" aria-labelledby="faq-title">
          <div className="shell faq-grid">
            <Reveal className="faq-intro">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden />
                Questions
              </p>
              <h2 id="faq-title" className="display">
                Before you <em>book the call.</em>
              </h2>
              <p className="lede">
                Straight answers about the model, the work and who owns the
                output.
              </p>
            </Reveal>

            <Reveal className="faq-list" delay={80}>
              {orbit.faqs.map((item, index) => (
                <details key={item.q} open={index === 0}>
                  <summary>
                    <span>{item.q}</span>
                    <span className="faq-plus" aria-hidden />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="section orbit-final" aria-labelledby="orbit-final-title">
          <div className="shell">
            <div className="orbit-final-card">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Next step
                </p>
                <h2 id="orbit-final-title" className="display orbit-final-title">
                  What should you <em>fix first?</em>
                </h2>
                <p className="lede">
                  Bring your three hardest clusters. We will map them live and
                  show you what the first twelve weeks could look like.
                </p>
              </Reveal>
              <Reveal className="orbit-final-actions" delay={80}>
                <a
                  href={orbit.ctaHref}
                  className="btn btn--primary btn--lg"
                >
                  {orbit.ctaLabel}
                </a>
                <a href="#signals" className="btn btn--ghost btn--lg">
                  Play with the model again
                  <ArrowRight size={17} strokeWidth={1.8} aria-hidden />
                </a>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <ConceptFooter
        tagline={orbit.footerTagline}
        note={orbit.footerNote}
      />
    </div>
  );
}
