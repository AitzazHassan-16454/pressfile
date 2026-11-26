import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_CONFIG.name} for bug reports, preset requests, or partnership inquiries.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          Contact {SITE_CONFIG.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Need a specific passport/exam preset added, found a browser compatibility bug, or want to reach us directly? Email{" "}
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="font-medium text-[var(--accent-primary)] underline"
          >
            {SITE_CONFIG.contactEmail}
          </a>{" "}
          or use the form below.
        </p>
      </header>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
