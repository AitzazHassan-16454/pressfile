import Link from "next/link";
import { ArrowUpRight, Check, Lock, Zap } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { HomeQuickStart } from "@/components/HomeQuickStart";
import { JsonLd } from "@/components/JsonLd";
import { GUIDES } from "@/lib/guides";
import { SITE_CONFIG, TOOLS } from "@/lib/site";

export default function HomePage() {
  const imageTools = TOOLS.filter((t) => t.category === "image");
  const pdfTools = TOOLS.filter((t) => t.category === "pdf");

  const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
  };

  return (
    <>
      <JsonLd data={siteSchema} />

      {/* Split Editorial + Utility Header */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-paper)]">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-forest)]" aria-hidden="true" />
              <span>100% Client-Side Image &amp; PDF Studio</span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Exact-size images &amp; clean PDFs—prepared right inside your browser.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Hit strict 20KB or 50KB portal caps, crop 35×45mm passport photos, batch-convert WebP/JPG/PNG, and merge or split PDFs with zero server uploads.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/compress-to-50kb"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
              >
                Compress to 50KB
              </Link>
              <Link
                href="/passport-photo-resizer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-well)]"
              >
                Passport Photo Resizer
              </Link>
              <Link
                href="/merge-split-pdf"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-well)] hover:text-[var(--ink-primary)]"
              >
                Merge &amp; Split PDF
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--ink-secondary)] sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[var(--accent-forest)]" aria-hidden="true" />
                <span>Files stay on device</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>No queue or limits</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
                <span>Batch ZIP export</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HomeQuickStart />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Targeted Tools Directory */}
        <section className="py-12 sm:py-14">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Image Preparation Tools
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Built around real upload constraints—exact KB limits, official millimeter ratios, and batch formats.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {imageTools.length} utilities
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {imageTools.map((tool) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--bg-well)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                      {tool.badge}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {tool.summary}
                  </p>
                </div>

                {tool.presets && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-3">
                    {tool.presets.map((preset) => (
                      <span
                        key={preset}
                        className="rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                      >
                        {preset}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>

          {/* PDF Section */}
          <div className="mt-14 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                PDF Document Suite
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Assemble scans or combine and extract sensitive PDFs in browser memory.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {pdfTools.length} utilities
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {pdfTools.map((tool) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--accent-forest-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-forest)]">
                      {tool.badge}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {tool.summary}
                  </p>
                </div>
                {tool.presets && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-3">
                    {tool.presets.map((preset) => (
                      <span
                        key={preset}
                        className="rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                      >
                        {preset}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>

        <AdSlot slotId="home-mid-leaderboard" />

        {/* Architecture Transparency Table */}
        <section className="py-10">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="max-w-2xl">
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                Why local browser processing outperforms cloud upload converters
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Passports, admission photos, signatures, and PDF statements should not sit on unknown third-party disks. Here is how PressFile handles files differently.
              </p>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    <th className="py-3 pr-4">Capability</th>
                    <th className="px-4 py-3 text-[var(--ink-primary)]">PressFile (Browser RAM)</th>
                    <th className="py-3 pl-4">Typical Cloud Converter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[var(--ink-primary)]">File Upload</td>
                    <td className="px-4 py-3 text-[var(--accent-forest)]">Never leaves your device</td>
                    <td className="py-3 pl-4 text-[var(--ink-secondary)]">Uploaded to remote servers</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[var(--ink-primary)]">Exact KB Targeting</td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">Binary-search quality + auto scale</td>
                    <td className="py-3 pl-4 text-[var(--ink-secondary)]">Fixed rough % presets</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[var(--ink-primary)]">Daily File Limits</td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">None (runs on your hardware)</td>
                    <td className="py-3 pl-4 text-[var(--ink-secondary)]">Often capped behind paywalls</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[var(--ink-primary)]">Waiting Queue</td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">Instant local execution</td>
                    <td className="py-3 pl-4 text-[var(--ink-secondary)]">Upload + server queue + download</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Practical Guides for SEO & E-E-A-T */}
        <section className="py-10">
          <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Practical Preparation Guides
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Clear documentation on file size math, DPI standards, and document security.
              </p>
            </div>
            <Link
              href="/guides"
              className="text-sm font-medium text-[var(--accent-primary)] hover:underline"
            >
              View all guides
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>{guide.category}</span>
                  <span>{guide.readTime}</span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
