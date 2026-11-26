import Link from "next/link";
import { SITE_CONFIG, TOOLS } from "@/lib/site";

export function SiteFooter() {
  const imageTools = TOOLS.filter((t) => t.category === "image");
  const pdfTools = TOOLS.filter((t) => t.category === "pdf");

  return (
    <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--ink-primary)] text-xs font-bold text-white">
                PF
              </span>
              <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Browser-native image compression, passport resizing, and PDF tools. Every byte stays on your device.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Image Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {imageTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={tool.href}
                    className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              PDF &amp; Guides
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {pdfTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={tool.href}
                    className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/guides"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  All Technical Guides
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Transparency
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  About {SITE_CONFIG.name}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.name}. Local-first file preparation tools.</p>
          <p>Client-side processing via HTML5 Canvas &amp; PDF-Lib.</p>
        </div>
      </div>
    </footer>
  );
}
