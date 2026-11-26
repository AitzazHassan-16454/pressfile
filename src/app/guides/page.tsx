import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Technical Guides — Image Compression, DPI Math & PDF Privacy",
  description:
    "Clear practical guides on hitting 20KB–50KB upload limits without blur, passport photo DPI conversions, and client-side PDF security.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Documentation &amp; Guides
        </span>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          Practical File Preparation Guides
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Clear explanations of pixel dimensions, 300 DPI passport standards, JPEG compression tradeoffs, and local browser document processing.
        </p>
      </header>

      <div className="mt-8 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        {GUIDES.map((guide) => (
          <article key={guide.slug} className="p-6">
            <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
              <span className="rounded bg-[var(--bg-well)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]">
                {guide.category}
              </span>
              <span>{guide.readTime}</span>
              <span>Updated {guide.publishedAt}</span>
            </div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--ink-primary)]">
              <Link href={`/guides/${guide.slug}`} className="hover:text-[var(--accent-primary)]">
                {guide.title}
              </Link>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {guide.description}
            </p>
            <div className="mt-4">
              <Link
                href={`/guides/${guide.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline"
              >
                <span>Read guide</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
