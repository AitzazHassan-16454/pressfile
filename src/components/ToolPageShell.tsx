import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG, TOOLS } from "@/lib/site";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SpecRow {
  label: string;
  value: string;
  notes: string;
}

interface ToolPageShellProps {
  slug: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  adSlotId: string;
  children: ReactNode;
  steps: { title: string; detail: string }[];
  specs?: SpecRow[];
  specsTitle?: string;
  technicalNote: string;
  faqs: FaqItem[];
}

export function ToolPageShell({
  slug,
  title,
  subtitle,
  categoryLabel,
  adSlotId,
  children,
  steps,
  specs,
  specsTitle = "Common Output Specifications",
  technicalNote,
  faqs,
}: ToolPageShellProps) {
  const pageUrl = `${SITE_CONFIG.url}/${slug}`;
  const relatedTools = TOOLS.filter((t) => t.slug !== slug).slice(0, 3);

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    description: subtitle,
    url: pageUrl,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_CONFIG.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: title,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd data={webAppSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <Link href="/" className="hover:text-[var(--ink-primary)]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{categoryLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-[var(--ink-primary)]">{title}</span>
        </nav>

        {/* Page Header */}
        <header className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {subtitle}
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)]">
            <Lock className="h-3.5 w-3.5 text-[var(--accent-forest)]" aria-hidden="true" />
            <span>Processed locally in browser RAM</span>
          </div>
        </header>

        {/* Interactive Workbench */}
        <section aria-label={`${title} workspace`}>{children}</section>

        {/* AdSense-safe spacing away from upload/download controls */}
        <AdSlot slotId={adSlotId} />

        {/* Editorial Guide & Specifications for SEO + AdSense Content Quality */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <section>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                How to use {title}
              </h2>
              <ol className="mt-4 space-y-3">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-well)] font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {specs && specs.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                  {specsTitle}
                </h2>
                <div className="mt-4 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-well)]/60 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        <th className="px-4 py-3">Preset / Use Case</th>
                        <th className="px-4 py-3">Target</th>
                        <th className="px-4 py-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {specs.map((row) => (
                        <tr key={row.label}>
                          <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                            {row.label}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[var(--ink-primary)] tabular-nums">
                            {row.value}
                          </td>
                          <td className="px-4 py-3 text-[var(--ink-secondary)]">
                            {row.notes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                Technical Architecture &amp; Privacy
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {technicalNote}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                Frequently Asked Questions
              </h2>
              <div className="mt-4 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group px-4 py-3.5">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink-primary)] marker:hidden">
                      <span className="flex items-center justify-between gap-4">
                        <span>{faq.question}</span>
                        <span className="font-mono text-xs text-[var(--ink-muted)] transition-transform group-open:rotate-45">
                          +
                        </span>
                      </span>
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Related Tools Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Next File Workflows
              </h2>
              <div className="mt-4 space-y-3">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    className="block rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] p-3.5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {tool.shortTitle}
                      </span>
                      <span className="rounded bg-[var(--bg-well)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                        {tool.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {tool.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
