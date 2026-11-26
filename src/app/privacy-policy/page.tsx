import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PressFile handles files locally in your browser, minimal site analytics, and Google AdSense cookie disclosures.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-muted)]">Last updated: November 26, 2026</p>

      <div className="mt-6 space-y-6 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            1. Local File Processing (Zero Uploads)
          </h2>
          <p className="mt-2">
            All image compression, passport cropping, format conversion, and PDF merging or splitting on {SITE_CONFIG.name} occur strictly on your device inside your web browser&apos;s memory. We do not upload, transmit, inspect, log, or store any images or PDF documents you open on this website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            2. Cookies &amp; Advertising (Google AdSense)
          </h2>
          <p className="mt-2">
            To keep {SITE_CONFIG.name} free without usage limits, this site may display advertisements served by Google AdSense and third-party ad partners. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites on the internet.
          </p>
          <p className="mt-2">
            Google&apos;s use of advertising cookies enables it and its partners to serve ads based on your visit to {SITE_CONFIG.name} and/or other sites. You may opt out of personalized advertising by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent-primary)] underline"
            >
              Google Ads Settings
            </a>{" "}
            or{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent-primary)] underline"
            >
              aboutads.info
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            3. Server Logs &amp; Contact Inquiries
          </h2>
          <p className="mt-2">
            Standard static web hosting may record basic non-identifying request metadata (such as browser type, referring URL, and timestamp) to maintain reliability and prevent abuse. If you email us directly via {SITE_CONFIG.contactEmail}, your message and email address are used solely to respond to your inquiry.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            4. Contact
          </h2>
          <p className="mt-2">
            For privacy questions, contact{" "}
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="font-medium text-[var(--accent-primary)] underline"
            >
              {SITE_CONFIG.contactEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
