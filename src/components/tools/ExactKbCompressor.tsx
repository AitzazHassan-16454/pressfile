"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, CheckCircle2, Download, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import {
  CompressedImageResult,
  OutputImageFormat,
  compressImageToTargetKB,
  downloadFilesAsZip,
  formatBytes,
  savingsPercent,
  triggerBlobDownload,
} from "@/lib/image-tools";

interface ExactKbCompressorProps {
  defaultTargetKB?: number;
}

const KB_PRESETS = [20, 50, 100, 200, 500];

export function ExactKbCompressor({ defaultTargetKB = 50 }: ExactKbCompressorProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [targetKB, setTargetKB] = useState<number>(defaultTargetKB);
  const [format, setFormat] = useState<OutputImageFormat>("image/jpeg");
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [allowDownscale, setAllowDownscale] = useState<boolean>(true);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CompressedImageResult[]>([]);

  const urlsRef = useRef<string[]>([]);

  const cleanupUrls = (items: CompressedImageResult[]) => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
  };

  useEffect(() => {
    urlsRef.current = results.map((r) => r.previewUrl);
  }, [results]);

  useEffect(() => {
    return () => {
      for (const url of urlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const runCompression = async (
    inputFiles: File[],
    options: { append?: boolean; kb?: number; fmt?: OutputImageFormat } = {}
  ) => {
    const kb = options.kb ?? targetKB;
    const fmt = options.fmt ?? format;
    if (inputFiles.length === 0) return;
    if (!Number.isFinite(kb) || kb < 5 || kb > 10000) {
      setError("Enter a valid target size between 5 KB and 10,000 KB.");
      return;
    }

    setError(null);
    setProcessing(true);

    try {
      const parsedMaxW = maxWidth.trim() ? Number(maxWidth) : undefined;
      if (parsedMaxW !== undefined && (!Number.isFinite(parsedMaxW) || parsedMaxW < 50)) {
        throw new Error("Max width must be at least 50 pixels or left blank.");
      }

      const nextResults: CompressedImageResult[] = [];
      for (const file of inputFiles) {
        const res = await compressImageToTargetKB(file, {
          targetKB: kb,
          mimeType: fmt,
          maxWidth: parsedMaxW,
          allowDownscale,
        });
        nextResults.push(res);
      }

      setResults((prev) => {
        if (options.append) {
          return [...prev, ...nextResults];
        }
        cleanupUrls(prev);
        return nextResults;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compress image.");
    } finally {
      setProcessing(false);
    }
  };

  const handleFilesAdded = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) {
      setError("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }
    setFiles((prev) => [...prev, ...valid]);
    void runCompression(valid, { append: true });
  };

  const handleClear = () => {
    setFiles([]);
    setError(null);
    setResults((prev) => {
      cleanupUrls(prev);
      return [];
    });
  };

  const handleRemoveOne = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setResults((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Dropzone & Results */}
      <div className="space-y-5 lg:col-span-8">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/bmp"
          multiple
          onFiles={handleFilesAdded}
          title="Drop JPG, PNG, or WebP images here"
          subtitle="Select one or multiple photos. Compression runs directly in your browser with automatic quality tuning."
          buttonLabel={files.length > 0 ? "Add more images" : "Select images"}
          compact={files.length > 0}
        />

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {processing && (
          <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 text-sm text-[var(--ink-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Optimizing {files.length} image(s) to ≤ {targetKB} KB…</span>
          </div>
        )}

        {results.length > 0 && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Compressed Output ({results.length})
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Target cap: <span className="font-mono font-medium tabular-nums">{targetKB} KB</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {results.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadFilesAsZip(
                        results.map((r) => ({ name: r.outputName, blob: r.blob })),
                        `pressfile-${targetKB}kb-batch.zip`
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download All ZIP</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-well)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {results.map((item, idx) => {
                const saved = savingsPercent(item.originalBytes, item.outputBytes);
                return (
                  <li
                    key={item.id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.previewUrl}
                        alt={`Compressed preview of ${item.originalName}`}
                        className="h-14 w-14 shrink-0 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {item.outputName}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-secondary)]">
                          <span className="font-mono tabular-nums">
                            {formatBytes(item.originalBytes)} →{" "}
                            <strong className="text-[var(--ink-primary)]">
                              {formatBytes(item.outputBytes)}
                            </strong>
                          </span>
                          <span className="font-mono tabular-nums">
                            {item.width}×{item.height}px
                          </span>
                          <span>Q{item.qualityUsed}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                              item.hitTarget
                                ? "bg-[var(--accent-forest-soft)] text-[var(--accent-forest)]"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            {item.hitTarget ? `Under ${targetKB} KB` : "Closest possible size"}
                          </span>
                          {saved > 0 && (
                            <span className="font-mono text-[11px] font-medium text-[var(--ink-muted)] tabular-nums">
                              -{saved}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => triggerBlobDownload(item.blob, item.outputName)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-primary)]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveOne(idx)}
                        aria-label={`Remove ${item.originalName}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:bg-[var(--bg-well)] hover:text-[var(--ink-primary)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Right: Precision Settings Rail */}
      <aside className="lg:col-span-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Compression Settings
          </h2>

          <div className="mt-4">
            <label
              htmlFor="target-kb-input"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Target Max File Size (KB)
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {KB_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetKB(preset)}
                  className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                    targetKB === preset
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {preset} KB
                </button>
              ))}
            </div>
            <input
              id="target-kb-input"
              type="number"
              min={5}
              max={10000}
              value={targetKB}
              onChange={(e) => setTargetKB(Number(e.target.value))}
              className="mt-2.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] tabular-nums"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="output-format-select"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Output Format
            </label>
            <select
              id="output-format-select"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputImageFormat)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              <option value="image/jpeg">JPG (Best for portals &amp; photos)</option>
              <option value="image/webp">WebP (Smallest web size)</option>
              <option value="image/png">PNG (Lossless graphics)</option>
            </select>
          </div>

          <div className="mt-4">
            <label
              htmlFor="max-width-input"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Max Width in Pixels (Optional)
            </label>
            <input
              id="max-width-input"
              type="number"
              min={50}
              placeholder="e.g. 1200 (leave blank for auto)"
              value={maxWidth}
              onChange={(e) => setMaxWidth(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] placeholder:font-sans placeholder:text-xs"
            />
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={allowDownscale}
              onChange={(e) => setAllowDownscale(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
            />
            <span>
              Automatically reduce pixel dimensions if lowest JPEG quality still exceeds {targetKB} KB.
            </span>
          </label>

          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={() => void runCompression(files)}
            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{files.length > 0 ? "Re-apply to Images" : "Upload Images First"}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
