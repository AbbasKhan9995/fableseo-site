"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { PreviewCta } from "@/components/preview-cta";

type ConceptNavProps = {
  links: { label: string; href: string }[];
  previewLabel?: string;
  ctaLabel: string;
  ctaHref?: string;
  nextHref?: string;
  nextLabel?: string;
};

export function ConceptNav({
  links,
  previewLabel,
  ctaLabel,
  ctaHref,
  nextHref,
  nextLabel,
}: ConceptNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-nav">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="shell nav-inner">
        <Link href="/" className="brand" aria-label="FableSEO home">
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
          <span>FableSEO</span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-side">
          {previewLabel ? (
            <span className="preview-index">{previewLabel}</span>
          ) : null}
          <div className="nav-cta">
            {ctaHref ? (
              <a href={ctaHref} className="btn btn--primary btn--sm">
                {ctaLabel}
              </a>
            ) : (
              <PreviewCta
                label={ctaLabel}
                className="btn btn--primary btn--sm"
                nextHref={nextHref}
                nextLabel={nextLabel}
              />
            )}
          </div>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X size={20} strokeWidth={1.8} aria-hidden />
            ) : (
              <Menu size={20} strokeWidth={1.8} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="mobile-nav">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-nav-link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="mobile-nav-cta">
            {ctaHref ? (
              <a
                href={ctaHref}
                className="btn btn--primary"
                onClick={() => setOpen(false)}
              >
                {ctaLabel}
              </a>
            ) : (
              <PreviewCta
                label={ctaLabel}
                className="btn btn--primary"
                nextHref={nextHref}
                nextLabel={nextLabel}
              />
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
