"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

type PreviewCtaProps = {
  label: string;
  className?: string;
  nextHref?: string;
  nextLabel?: string;
};

export function PreviewCta({
  label,
  className = "btn btn--primary",
  nextHref,
  nextLabel,
}: PreviewCtaProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {label}
      </button>
      <dialog
        ref={dialogRef}
        className="preview-dialog"
        aria-labelledby="preview-dialog-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        <div className="preview-dialog-card">
          <button
            type="button"
            className="preview-dialog-close"
            onClick={close}
            aria-label="Close preview note"
          >
            <X size={18} strokeWidth={1.8} aria-hidden />
          </button>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden />
            Design preview
          </p>
          <h2 id="preview-dialog-title" className="preview-dialog-title">
            This part is not wired up yet.
          </h2>
          <p className="preview-dialog-copy">
            This page is a visual preview for FableSEO. On the live site, this
            button would open the booking flow. For now, try the interactive 3D
            model or compare the three directions with the switcher below.
          </p>
          <div className="preview-dialog-actions">
            <button type="button" className="btn btn--primary" onClick={close}>
              Keep exploring
            </button>
            {nextHref && nextLabel ? (
              <Link
                href={nextHref}
                className="btn btn--ghost"
                onClick={close}
              >
                {nextLabel}
                <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
