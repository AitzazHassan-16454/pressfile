"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, FileDown, Loader2, Trash2 } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import { formatBytes, triggerBlobDownload } from "@/lib/image-tools";
import { PdfMargin, PdfOrientation, PdfPageSize, buildPdfFromImages } from "@/lib/pdf-tools";

interface QueuedImage {
  id: string;
  file: File;
  thumbUrl: string;
}

export function ImagesToPdfTool() {
  const [items, setItems] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSize>("a4");
  const [orientation, setOrientation] = useState<PdfOrientation>("auto");
  const [margin, setMargin] = useState<PdfMargin>("small");
  const [building, setBuilding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      for (const item of items) URL.revokeObjectURL(item.thumbUrl);
    };
  }, [items]);

  const handleFiles = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) {
      setError("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }
    setError(null);
    const additions: QueuedImage[] = valid.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      thumbUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...additions]);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.thumbUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleGenerate = async () => {
    if (items.length === 0) return;
    setBuilding(true);
    setError(null);
    try {
      const pdfBlob = await buildPdfFromImages(
        items.map((i) => i.file),
        { pageSize, orientation, margin }
      );
      triggerBlobDownload(pdfBlob, "pressfile-images.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to build PDF.");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp"
          multiple
          onFiles={handleFiles}
          title="Drop photos, scans, or receipts to combine into PDF"
          subtitle="Reorder pages cleanly before exporting. Supports JPG, PNG, and WebP locally in your browser."
          buttonLabel={items.length > 0 ? "Add more pages" : "Select images"}
          compact={items.length > 0}
        />

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {items.length > 0 && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Page Order ({items.length} {items.length === 1 ? "page" : "pages"})
              </h2>
              <button
                type="button"
                onClick={() => {
                  for (const i of items) URL.revokeObjectURL(i.thumbUrl);
                  setItems([]);
                }}
                className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Clear all
              </button>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {items.map((item, idx) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-6 shrink-0 font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <img
                      src={item.thumbUrl}
                      alt={`Page ${idx + 1}: ${item.file.name}`}
                      className="h-12 w-10 shrink-0 rounded border border-[var(--border-hairline)] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {item.file.name}
                      </p>
                      <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                        {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label={`Move ${item.file.name} up`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-well)] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label={`Move ${item.file.name} down`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-well)] disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label={`Remove ${item.file.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:bg-[var(--bg-well)] hover:text-[var(--ink-primary)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <aside className="lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">PDF Layout</h2>

          <div>
            <label htmlFor="pdf-page-size" className="block text-xs font-medium text-[var(--ink-secondary)]">
              Page Size
            </label>
            <select
              id="pdf-page-size"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as PdfPageSize)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
            >
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">US Letter (8.5 × 11 in)</option>
              <option value="fit">Fit to Exact Image Size</option>
            </select>
          </div>

          {pageSize !== "fit" && (
            <div>
              <label htmlFor="pdf-orient" className="block text-xs font-medium text-[var(--ink-secondary)]">
                Orientation
              </label>
              <select
                id="pdf-orient"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              >
                <option value="auto">Auto (Match each image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="pdf-margin" className="block text-xs font-medium text-[var(--ink-secondary)]">
              Page Margin
            </label>
            <select
              id="pdf-margin"
              value={margin}
              onChange={(e) => setMargin(e.target.value as PdfMargin)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
            >
              <option value="none">No Margin (Full bleed)</option>
              <option value="small">Small (24 pt)</option>
              <option value="comfortable">Comfortable (48 pt)</option>
            </select>
          </div>

          <button
            type="button"
            disabled={items.length === 0 || building}
            onClick={() => void handleGenerate()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {building ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Building PDF…</span>
              </>
            ) : (
              <>
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Create &amp; Download PDF</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
