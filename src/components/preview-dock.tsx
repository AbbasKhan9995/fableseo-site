import Link from "next/link";
import { concepts } from "@/lib/preview-fixtures";

export function PreviewDock({ current }: { current: string }) {
  return (
    <nav className="preview-dock" aria-label="Design previews">
      {concepts.map((concept) => (
        <Link
          key={concept.slug}
          href={concept.slug}
          aria-current={concept.slug === current ? "page" : undefined}
        >
          <span className="dock-index">{concept.index}</span>
          <span className="dock-name">{concept.short}</span>
        </Link>
      ))}
    </nav>
  );
}
