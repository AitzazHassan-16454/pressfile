"use client";

import Link from "next/link";
import { ArrowRight, FileText, Image as ImageIcon } from "lucide-react";
import { useState } from "react";

const QUICK_ROUTES = [
  {
    kind: "image",
    title: "Compress to 50 KB",
    detail: "Auto-tuned JPEG/WebP for forms & admissions",
    href: "/compress-to-50kb",
  },
  {
    kind: "image",
    title: "Compress to 20 KB",
    detail: "Tight limit for signatures & thumbnails",
    href: "/compress-to-20kb",
  },
  {
    kind: "image",
    title: "Passport & ID Photo",
    detail: "35×45mm, 2×2 in, or custom px @ 300 DPI",
    href: "/passport-photo-resizer",
  },
  {
    kind: "image",
    title: "WebP ↔ JPG / PNG",
    detail: "Batch convert formats + ZIP export",
    href: "/image-converter",
  },
  {
    kind: "pdf",
    title: "Images to PDF",
    detail: "Scans & receipts into A4 or Letter PDF",
    href: "/images-to-pdf",
  },
  {
    kind: "pdf",
    title: "Merge or Split PDF",
    detail: "Combine PDFs or extract exact page ranges",
    href: "/merge-split-pdf",
  },
];

export function HomeQuickStart() {
  const [filter, setFilter] = useState<"all" | "image" | "pdf">("all");
  const visible = QUICK_ROUTES.filter((r) => filter === "all" || r.kind === filter);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Direct Workbench Launch
          </span>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Choose a targeted task to open immediately
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] p-0.5 text-xs">
          {(["all", "image", "pdf"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded px-2.5 py-1 font-medium capitalize transition-colors ${
                filter === tab
                  ? "bg-[var(--ink-primary)] text-white"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3.5 divide-y divide-[var(--border-hairline)]">
        {visible.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[var(--bg-paper)]/70"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
                {item.kind === "pdf" ? (
                  <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                ) : (
                  <ImageIcon className="h-4 w-4 text-[var(--accent-forest)]" aria-hidden="true" />
                )}
              </span>
              <div>
                <div className="text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                  {item.title}
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">{item.detail}</div>
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
