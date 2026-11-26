import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of service, acceptable use, and client-side processing disclaimers for PressFile.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-muted)]">Last updated: November 26, 2026</p>

      <div className="mt-6 space-y-6 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            1. Service Overview
          </h2>
          <p className="mt-2">
            {SITE_CONFIG.name} provides free browser-based utilities for compressing, resizing, and converting images and assembling or splitting PDF documents. By accessing this site, you agree to these terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            2. User Responsibility &amp; Verification
          </h2>
          <p className="mt-2">
            Because all processing runs locally in your browser, you retain full ownership and responsibility for your input and output files. Before submitting resized photos or merged PDFs to official portals (such as passport offices, embassies, universities, or government portals), you are responsible for verifying that the exported file meets their latest official requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            3. Warranty Disclaimer
          </h2>
          <p className="mt-2">
            The tools and guides on {SITE_CONFIG.name} are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. Always keep backup copies of important original documents.
          </p>
        </section>
      </div>
    </div>
  );
}
