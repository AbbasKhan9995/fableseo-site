"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, RotateCw } from "lucide-react";
import { ConceptFooter } from "@/components/concept-footer";
import { ConceptIndex } from "@/components/concept-index";
import { ConceptNav } from "@/components/concept-nav";
import { PreviewCta } from "@/components/preview-cta";
import { PreviewDock } from "@/components/preview-dock";
import { Reveal } from "@/components/reveal";
import { atlas, concepts } from "@/lib/preview-fixtures";
import type { AtlasLayer } from "./AtlasScene";

const AtlasScene = dynamic(() => import("./AtlasScene"), {
  ssr: false,
  loading: () => (
    <div
      className="atlas-stage scene-skeleton"
      role="status"
      aria-label="Loading the 3D search terrain"
    >
      <span className="scene-skeleton-ring" aria-hidden />
      <span className="scene-skeleton-dot" aria-hidden />
      <span className="scene-skeleton-label">Surveying terrain…</span>
    </div>
  ),
});

const LAYER_PROMISES: Record<AtlasLayer, string> = {
  demand: "Find the long-tail clusters with real buying intent.",
  competition: "Score who holds each hill and how hard it is to take.",
  probability: "Rank the moves by your right to win, not just volume.",
};

const HERO_STATS = [
  { value: "48,210", label: "Queries mapped" },
  { value: "126", label: "Clusters scored" },
  { value: "14", label: "In striking range" },
];

export function SignalAtlasPage() {
  const [layer, setLayer] = useState<AtlasLayer>("demand");
  const [replayToken, setReplayToken] = useState(0);
  const nextConcept = concepts[2];
  const activeLayer =
    atlas.layers.find((item) => item.id === layer) ?? atlas.layers[0];

  const selectLayer = (nextLayer: AtlasLayer) => {
    setLayer(nextLayer);
    setReplayToken((value) => value + 1);
  };

  return (
    <div className="concept concept--atlas">
      <ConceptNav
        links={atlas.navLinks}
        previewLabel={atlas.previewLabel}
        ctaLabel={atlas.ctaLabel}
        nextHref={nextConcept.slug}
        nextLabel={`Next concept: ${nextConcept.name}`}
      />

      <main id="main-content">
        <section className="atlas-hero" aria-labelledby="atlas-title">
          <div className="shell atlas-hero-grid">
            <div className="atlas-copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  FableSEO · Search terrain model
                </p>
              </Reveal>
              <Reveal delay={70}>
                <h1 id="atlas-title" className="display atlas-title">
                  Stop guessing which <em>hill to climb.</em>
                </h1>
              </Reveal>
              <Reveal delay={130}>
                <p className="lede atlas-lede">
                  We map every query your buyers use as terrain: demand height,
                  competition slope and the shortest route to page one. Then we
                  walk it with you, week by week.
                </p>
              </Reveal>
              <Reveal delay={190}>
                <div className="atlas-actions">
                  <PreviewCta
                    label={atlas.ctaLabel}
                    className="btn btn--primary btn--lg"
                    nextHref={nextConcept.slug}
                    nextLabel={`Next concept: ${nextConcept.name}`}
                  />
                  <a href="#terrain" className="btn btn--ghost btn--lg">
                    Read the terrain
                    <ArrowDown size={17} strokeWidth={1.8} aria-hidden />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={250}>
                <dl className="atlas-hero-stats">
                  {HERO_STATS.map((stat) => (
                    <div key={stat.label} className="atlas-hero-stat">
                      <dt>{stat.label}</dt>
                      <dd className="tabular">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>

            <Reveal className="atlas-stage-wrap" delay={120}>
              <AtlasScene layer={layer} replayToken={replayToken} />

              <div className="terrain-controls">
                <div
                  className="terrain-tabs"
                  role="group"
                  aria-label="Terrain layer"
                >
                  {atlas.layers.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="terrain-tab"
                      aria-pressed={layer === item.id}
                      onClick={() => selectLayer(item.id)}
                    >
                      {item.tab}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm terrain-replay"
                  onClick={() => setReplayToken((value) => value + 1)}
                >
                  <RotateCw size={15} strokeWidth={1.8} aria-hidden />
                  Replay route
                </button>
              </div>
              <p className="stage-caption">
                <span>Sample market · 126 clusters</span>
                <span>Orange line = first route</span>
              </p>
            </Reveal>
          </div>
        </section>

        <section
          id="terrain"
          className="section atlas-terrain-section"
          aria-labelledby="terrain-title"
        >
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="atlas-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Read the terrain
                </p>
                <h2 id="terrain-title" className="display">
                  Three layers. <em>One route.</em>
                </h2>
              </div>
              <p className="lede">
                Switch the model above or the layers here. Demand shows where
                the market is. Competition shows what it costs to enter.
                Win probability shows where you should actually start.
              </p>
            </div>

            <div className="atlas-readout-grid">
              <div
                id="terrain-readout"
                className="atlas-layer-panel"
                aria-live="polite"
              >
                <div className="atlas-layer-panel-head">
                  <span className="chip chip--accent">{activeLayer.tab}</span>
                  <span className="atlas-layer-step tabular">
                    0{atlas.layers.findIndex((item) => item.id === layer) + 1} / 03
                  </span>
                </div>
                <p className="atlas-metric tabular">{activeLayer.metric}</p>
                <p className="atlas-metric-label">{activeLayer.metricLabel}</p>
                <h3 className="atlas-layer-title">{activeLayer.title}</h3>
                <p className="atlas-layer-body">{activeLayer.body}</p>
                <dl className="atlas-mini-stats">
                  {activeLayer.readouts.map((readout) => (
                    <div key={readout.label} className="atlas-mini-stat">
                      <dt>{readout.label}</dt>
                      <dd className="tabular">{readout.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="atlas-ledger" aria-label="Terrain layers explained">
                {atlas.layers.map((item, index) => {
                  const selected = item.id === layer;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="atlas-ledger-row"
                      aria-pressed={selected}
                      onClick={() => selectLayer(item.id)}
                    >
                      <span className="atlas-ledger-index">0{index + 1}</span>
                      <span className="atlas-ledger-body">
                        <span className="atlas-ledger-title">{item.tab}</span>
                        <span className="atlas-ledger-copy">
                          {LAYER_PROMISES[item.id]}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="atlas-ledger-icon"
                        size={20}
                        strokeWidth={1.7}
                        aria-hidden
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          id="route"
          className="section atlas-route"
          aria-labelledby="route-title"
        >
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="atlas-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  First fourteen days
                </p>
                <h2 id="route-title" className="display">
                  From blank map to <em>first pages live.</em>
                </h2>
              </div>
              <p className="lede">
                No sixty-page audit that dies in a shared drive. Two weeks to a
                route your team can argue with, and the first pages already
                moving.
              </p>
            </div>

            <ol className="atlas-days">
              {atlas.days.map((day, index) => (
                <Reveal
                  as="li"
                  key={day.day}
                  delay={index * 70}
                  className="atlas-day"
                >
                  <span className="atlas-day-index" aria-hidden>
                    0{index + 1}
                  </span>
                  <p className="atlas-day-when">{day.day}</p>
                  <h3 className="atlas-day-title">{day.title}</h3>
                  <p className="atlas-day-body">{day.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="clusters"
          className="section atlas-clusters"
          aria-labelledby="clusters-title"
        >
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="atlas-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Striking range
                </p>
                <h2 id="clusters-title" className="display">
                  The moves we would <em>argue for first.</em>
                </h2>
              </div>
              <p className="lede">
                A sample slice of the route: four clusters with a realistic
                path to page one in twelve weeks, ranked by right to win.
              </p>
            </div>

            <Reveal>
              <div
                className="table-scroll"
                role="region"
                aria-label="Sample priority clusters"
                tabIndex={0}
              >
                <table className="route-table">
                  <thead>
                    <tr>
                      <th scope="col">Cluster</th>
                      <th scope="col">Intent</th>
                      <th scope="col">Difficulty</th>
                      <th scope="col">12-week target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {atlas.routes.map((route, index) => (
                      <tr key={route.cluster}>
                        <th scope="row">
                          <span className="route-index" aria-hidden>
                            0{index + 1}
                          </span>
                          {route.cluster}
                        </th>
                        <td>
                          <span className="chip">{route.intent}</span>
                        </td>
                        <td>
                          <span
                            className={`difficulty difficulty--${route.difficulty.toLowerCase()}`}
                          >
                            <span className="difficulty-dot" aria-hidden />
                            {route.difficulty}
                          </span>
                        </td>
                        <td className="route-target tabular">{route.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
            <p className="sample-note atlas-table-note">
              Sample clusters and targets for preview only. Real routes are
              built from your crawl, Search Console and CRM data.
            </p>
          </div>
        </section>

        <section
          className="atlas-statband section--tight"
          aria-label="Sample terrain outcomes"
        >
          <div className="shell">
            <dl className="atlas-stat-grid">
              {atlas.darkStats.map((stat) => (
                <div key={stat.label} className="atlas-stat">
                  <dt>{stat.label}</dt>
                  <dd className="tabular">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <p className="atlas-stat-note">
              Illustrative twelve-week model. The map changes when your
              authority, content or product advantage changes.
            </p>
          </div>
        </section>

        <section id="faq" className="section atlas-faq" aria-labelledby="atlas-faq-title">
          <div className="shell">
            <div className="section-head section-head--split">
              <div className="atlas-heading">
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Questions
                </p>
                <h2 id="atlas-faq-title" className="display">
                  What founders ask <em>before the map.</em>
                </h2>
              </div>
              <p className="lede">
                The short version: this is a planning model, not a prettier
                keyword export.
              </p>
            </div>

            <div className="atlas-faq-grid">
              {atlas.faqs.map((item, index) => (
                <Reveal key={item.q} delay={index * 60}>
                  <details className="atlas-faq-item" open={index === 0}>
                    <summary>
                      <span className="atlas-faq-index" aria-hidden>
                        0{index + 1}
                      </span>
                      <span className="atlas-faq-question">{item.q}</span>
                      <span className="atlas-faq-plus" aria-hidden />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section atlas-final" aria-labelledby="atlas-final-title">
          <div className="shell">
            <div className="atlas-final-inner">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden />
                  Next step
                </p>
                <h2 id="atlas-final-title" className="display atlas-final-title">
                  Ready to see your terrain?
                </h2>
                <p className="lede atlas-final-lede">
                  Send one domain and the market you care about. We will bring
                  a first-pass terrain map to the call and show you where the
                  route starts.
                </p>
              </Reveal>
              <Reveal className="atlas-final-actions" delay={80}>
                <PreviewCta
                  label={atlas.ctaLabel}
                  className="btn btn--primary btn--lg"
                  nextHref={nextConcept.slug}
                  nextLabel={`Next concept: ${nextConcept.name}`}
                />
                <a href="#terrain" className="btn btn--ghost btn--lg">
                  Back to the terrain
                  <ArrowRight size={17} strokeWidth={1.8} aria-hidden />
                </a>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <ConceptIndex current="/signal-atlas" />
      <ConceptFooter />
      <PreviewDock current="/signal-atlas" />
    </div>
  );
}
