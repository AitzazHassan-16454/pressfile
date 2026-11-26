import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { GUIDES, getGuideBySlug } from "@/lib/guides";
import { SITE_CONFIG } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedAt,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
    },
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to guides</span>
        </Link>

        <header className="mt-5 border-b border-[var(--border-hairline)] pb-6">
          <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
            <span className="rounded bg-[var(--bg-well)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]">
              {guide.category}
            </span>
            <span>{guide.readTime}</span>
            <span>{guide.publishedAt}</span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
            {guide.description}
          </p>
        </header>

        <div className="mt-8 space-y-8">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <AdSlot slotId="guide-article-bottom" />

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Ready to try it
            </div>
            <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
              Apply these specifications directly inside your browser.
            </p>
          </div>
          <Link
            href={guide.relatedToolHref}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <span>{guide.relatedToolLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </>
  );
}
