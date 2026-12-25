import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { concepts } from "@/lib/preview-fixtures";

export function ConceptIndex({ current }: { current: string }) {
  return (
    <section className="section concept-index" aria-labelledby="concept-index-title">
      <div className="shell">
        <div className="concept-index-head">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden />
            Three directions
          </p>
          <h2 id="concept-index-title" className="display concept-index-title">
            Same promise. Three ways to show it.
          </h2>
          <p className="lede">
            Each direction is a complete landing page concept for FableSEO, not
            a skin swap. Open one to try its 3D model on desktop or phone.
          </p>
        </div>

        <div className="concept-grid">
          {concepts.map((concept) => {
            const isCurrent = concept.slug === current;
            return (
              <Link
                key={concept.slug}
                href={concept.slug}
                className="concept-card"
                data-current={isCurrent}
                aria-current={isCurrent ? "page" : undefined}
              >
                <div className="concept-card-top">
                  <span className="concept-card-index">{concept.index}</span>
                  <div className="concept-swatches" aria-hidden>
                    {concept.palette.map((color) => (
                      <span key={color} style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </div>
                <div className="concept-card-body">
                  <h3>{concept.name}</h3>
                  <p>{concept.tagline}</p>
                </div>
                <span className="concept-card-link">
                  {isCurrent ? "You are here" : "View concept"}
                  {isCurrent ? null : (
                    <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden />
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
