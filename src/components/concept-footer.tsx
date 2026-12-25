import { brand } from "@/lib/preview-fixtures";

type ConceptFooterProps = {
  tagline?: string;
  note?: string;
};

export function ConceptFooter({ tagline, note }: ConceptFooterProps) {
  return (
    <footer className="concept-footer">
      <div className="shell footer-inner">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden>
            <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
              <circle cx="16" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.6" />
              <ellipse
                cx="16"
                cy="16"
                rx="13"
                ry="5.2"
                stroke="currentColor"
                strokeWidth="1.4"
                transform="rotate(-28 16 16)"
                opacity="0.7"
              />
              <circle cx="16" cy="16" r="2.6" fill="currentColor" />
              <circle cx="26.2" cy="10.1" r="1.8" fill="currentColor" />
            </svg>
          </span>
          <div>
            <p className="footer-name">{brand.name}</p>
            <p className="footer-domain">
              {brand.domain}
              {tagline ? ` · ${tagline}` : " · 3D design preview"}
            </p>
          </div>
        </div>
        <p className="footer-note">{note ?? brand.previewNote}</p>
      </div>
    </footer>
  );
}
