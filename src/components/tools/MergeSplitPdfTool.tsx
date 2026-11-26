"use client";

import { useState } from "react";
import { Archive, ArrowDown, ArrowUp, FileText, Loader2, Scissors, Trash2 } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import { formatBytes, triggerBlobDownload } from "@/lib/image-tools";
import {
  burstPdfToZip,
  extractPdfPages,
  inspectPdfPageCount,
  mergePdfFiles,
} from "@/lib/pdf-tools";

interface PdfQueueEntry {
  id: string;
  file: File;
  pageCount: number;
}

export function MergeSplitPdfTool() {
  const [mode, setMode] = useState<"merge" | "split">("merge");

  // Merge state
  const [mergeList, setMergeList] = useState<PdfQueueEntry[]>([]);
  const [merging, setMerging] = useState<boolean>(false);

  // Split state
  const [splitEntry, setSplitEntry] = useState<PdfQueueEntry | null>(null);
  const [rangeInput, setRangeInput] = useState<string>("1");
  const [splitting, setSplitting] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleAddMergeFiles = async (incoming: File[]) => {
    setError(null);
    setStatusMessage(null);
    const pdfs = incoming.filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) {
      setError("Please select valid PDF files.");
      return;
    }

    try {
      const additions: PdfQueueEntry[] = [];
      for (const file of pdfs) {
        const pageCount = await inspectPdfPageCount(file);
        additions.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          pageCount,
        });
      }
      setMergeList((prev) => [...prev, ...additions]);
    } catch {
      setError("One or more PDFs appear encrypted or corrupted and could not be read.");
    }
  };

  const moveMergeItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= mergeList.length) return;
    setMergeList((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const runMerge = async () => {
    setError(null);
    setStatusMessage(null);
    setMerging(true);
    try {
      const mergedBlob = await mergePdfFiles(mergeList.map((e) => e.file));
      const totalPages = mergeList.reduce((sum, item) => sum + item.pageCount, 0);
      triggerBlobDownload(mergedBlob, "pressfile-merged.pdf");
      setStatusMessage(`Merged ${mergeList.length} PDFs (${totalPages} total pages).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setMerging(false);
    }
  };

  const handleSelectSplitFile = async (incoming: File[]) => {
    setError(null);
    setStatusMessage(null);
    const file = incoming[0];
    if (!file || (!file.type.includes("pdf") && !file.name.toLowerCase().endsWith(".pdf"))) {
      setError("Please select a valid PDF file.");
      return;
    }
    try {
      const pageCount = await inspectPdfPageCount(file);
      setSplitEntry({
        id: `${file.name}-${file.lastModified}`,
        file,
        pageCount,
      });
      setRangeInput(pageCount > 1 ? `1-${Math.min(2, pageCount)}` : "1");
    } catch {
      setError("Unable to open this PDF. Encrypted PDFs must be unlocked first.");
    }
  };

  const runExtract = async () => {
    if (!splitEntry) return;
    setError(null);
    setStatusMessage(null);
    setSplitting(true);
    try {
      const { blob, pageCount } = await extractPdfPages(splitEntry.file, rangeInput);
      const base = splitEntry.file.name.replace(/\.pdf$/i, "");
      triggerBlobDownload(blob, `${base}-extracted.pdf`);
      setStatusMessage(`Extracted ${pageCount} page(s) into a new PDF.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract pages.");
    } finally {
      setSplitting(false);
    }
  };

  const runBurstZip = async () => {
    if (!splitEntry) return;
    setError(null);
    setStatusMessage(null);
    setSplitting(true);
    try {
      const { zipBlob, pageCount } = await burstPdfToZip(splitEntry.file);
      const base = splitEntry.file.name.replace(/\.pdf$/i, "");
      triggerBlobDownload(zipBlob, `${base}-pages.zip`);
      setStatusMessage(`Split all ${pageCount} pages into individual PDFs (ZIP).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
    } finally {
      setSplitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("merge");
            setError(null);
            setStatusMessage(null);
          }}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "merge"
              ? "bg-[var(--ink-primary)] text-white"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Merge PDFs
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("split");
            setError(null);
            setStatusMessage(null);
          }}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "split"
              ? "bg-[var(--ink-primary)] text-white"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Split &amp; Extract Pages
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-lg border border-emerald-200 bg-[var(--accent-forest-soft)] px-4 py-3 text-sm text-[var(--accent-forest)]">
          {statusMessage}
        </div>
      )}

      {mode === "merge" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <FileDropzone
              accept="application/pdf,.pdf"
              multiple
              onFiles={(f) => void handleAddMergeFiles(f)}
              title="Drop 2 or more PDF files to combine"
              subtitle="Reorder documents before merging. Confidential files remain 100% in your browser."
              buttonLabel={mergeList.length > 0 ? "Add more PDFs" : "Select PDFs"}
              compact={mergeList.length > 0}
            />

            {mergeList.length > 0 && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
                  <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                    Documents to Merge ({mergeList.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMergeList([])}
                    className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    Clear all
                  </button>
                </div>

                <ul className="divide-y divide-[var(--border-hairline)]">
                  {mergeList.map((entry, idx) => (
                    <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <FileText className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                            {entry.file.name}
                          </p>
                          <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                            {entry.pageCount} {entry.pageCount === 1 ? "page" : "pages"} ·{" "}
                            {formatBytes(entry.file.size)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveMergeItem(idx, -1)}
                          aria-label={`Move ${entry.file.name} up`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-well)] disabled:opacity-35"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === mergeList.length - 1}
                          onClick={() => moveMergeItem(idx, 1)}
                          aria-label={`Move ${entry.file.name} down`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-well)] disabled:opacity-35"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMergeList((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove ${entry.file.name}`}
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
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Merge Summary</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-secondary)]">Queued PDFs</dt>
                  <dd className="font-mono font-semibold tabular-nums">{mergeList.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-secondary)]">Total Pages</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {mergeList.reduce((acc, item) => acc + item.pageCount, 0)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={mergeList.length < 2 || merging}
                onClick={() => void runMerge()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {merging ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Merging…</span>
                  </>
                ) : (
                  <span>Merge &amp; Download PDF</span>
                )}
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <FileDropzone
              accept="application/pdf,.pdf"
              multiple={false}
              onFiles={(f) => void handleSelectSplitFile(f)}
              title={
                splitEntry
                  ? `${splitEntry.file.name} (${splitEntry.pageCount} pages)`
                  : "Drop a single PDF to split or extract pages"
              }
              subtitle="Extract specific page ranges into a new PDF or split every page into a ZIP archive."
              buttonLabel={splitEntry ? "Choose another PDF" : "Select PDF"}
              compact={Boolean(splitEntry)}
            />
          </div>

          <aside className="lg:col-span-5">
            <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Extract or Split Options
              </h2>

              <div>
                <label htmlFor="page-range-input" className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Page Range {splitEntry ? `(1–${splitEntry.pageCount})` : ""}
                </label>
                <input
                  id="page-range-input"
                  type="text"
                  placeholder="e.g. 1-3, 5, 8-10"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm"
                />
                <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                  Separate pages or ranges with commas (example: <code className="font-mono">1-3, 6</code>).
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={!splitEntry || splitting}
                  onClick={() => void runExtract()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Scissors className="h-4 w-4" aria-hidden="true" />
                  <span>Extract Selected Pages as PDF</span>
                </button>

                <button
                  type="button"
                  disabled={!splitEntry || splitting}
                  onClick={() => void runBurstZip()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-paper)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-well)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span>Split Every Page into ZIP</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
