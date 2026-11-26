import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "About PressFile — Local-First Image & PDF Utilities",
  description:
    "Learn how PressFile builds fast, zero-upload image compression, passport resizing, and PDF tools directly in browser memory.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
        About {SITE_CONFIG.name}
      </h1>

      <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <p>
          {SITE_CONFIG.name} is a focused suite of browser-native image and PDF utilities built for people preparing real-world uploads—exam applications, passport and visa portraits, signatures, receipts, and multi-page PDF paperwork.
        </p>
        <p>
          Most online file converters require uploading personal photos and sensitive PDFs to remote servers. {SITE_CONFIG.name} takes a simpler, safer approach: every compression loop, pixel crop, format conversion, and PDF merge runs locally inside your browser using the HTML5 Canvas API and in-memory PDF manipulation.
        </p>
        <h2 className="pt-3 text-lg font-semibold text-[var(--ink-primary)]">
          What we prioritize
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Precision limits:</strong> Real binary-search targeting for strict 20KB, 50KB, and 100KB form requirements instead of guesswork sliders.
          </li>
          <li>
            <strong>Privacy by architecture:</strong> Zero file storage, zero server queues, and automatic metadata stripping when re-encoding images.
          </li>
          <li>
            <strong>Clear documentation:</strong> Transparent explanations of DPI math, aspect ratios, and PDF structure alongside every tool.
          </li>
        </ul>
        <p className="pt-2">
          Questions or feature requests? Reach us via the{" "}
          <Link href="/contact" className="font-medium text-[var(--accent-primary)] hover:underline">
            Contact page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
