"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Download, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import {
  CompressedImageResult,
  OutputImageFormat,
  convertImageFormat,
  downloadFilesAsZip,
  formatBytes,
  savingsPercent,
  triggerBlobDownload,
} from "@/lib/image-tools";

export function ImageConverter() {
  const [files, setFiles] = useState<File[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputImageFormat>("image/webp");
  const [quality, setQuality] = useState<number>(85);
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CompressedImageResult[]>([]);

  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    urlsRef.current = results.map((r) => r.previewUrl);
  }, [results]);

  useEffect(() => {
    return () => {
      for (const u of urlsRef.current) URL.revokeObjectURL(u);
    };
  }, []);

  const runConversion = async (inputFiles: File[], append = false) => {
    if (inputFiles.length === 0) return;
    setProcessing(true);
    setError(null);

    try {
      const parsedMaxW = maxWidth.trim() ? Number(maxWidth) : undefined;
      const converted: CompressedImageResult[] = [];
      for (const file of inputFiles) {
        converted.push(
          await convertImageFormat(file, {
            mimeType: targetFormat,
            quality: quality / 100,
            maxWidth: parsedMaxW && parsedMaxW >= 50 ? parsedMaxW : undefined,
          })
        );
      }

      setResults((prev) => {
        if (append) return [...prev, ...converted];
        for (const r of prev) URL.revokeObjectURL(r.previewUrl);
        return converted;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleFiles = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) {
      setError("Select valid image files (WebP, PNG, JPG, GIF, BMP).");
      return;
    }
    setFiles((prev) => [...prev, ...valid]);
    void runConversion(valid, true);
  };

  const clearAll = () => {
    setFiles([]);
    setError(null);
    setResults((prev) => {
      for (const r of prev) URL.revokeObjectURL(r.previewUrl);
      return [];
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <FileDropzone
          accept="image/*"
          multiple
          onFiles={handleFiles}
          title="Drop images to convert between WebP, JPG & PNG"
          subtitle="Batch-convert photos or web assets locally without losing color accuracy or hitting upload queues."
          buttonLabel={files.length > 0 ? "Add more images" : "Select images"}
          compact={files.length > 0}
        />

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {processing && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--ink-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Converting {files.length} image(s)…</span>
          </div>
        )}

        {results.length > 0 && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Converted Files ({results.length})
              </h2>
              <div className="flex items-center gap-2">
                {results.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadFilesAsZip(
                        results.map((r) => ({ name: r.outputName, blob: r.blob })),
                        "pressfile-converted.zip"
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download ZIP</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-well)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {results.map((item) => {
                const delta = savingsPercent(item.originalBytes, item.outputBytes);
                return (
                  <li key={item.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.previewUrl}
                        alt={`Converted preview of ${item.outputName}`}
                        className="h-12 w-12 shrink-0 rounded border border-[var(--border-hairline)] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {item.outputName}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                          {formatBytes(item.originalBytes)} →{" "}
                          <strong className="text-[var(--ink-primary)]">{formatBytes(item.outputBytes)}</strong>
                          {delta > 0 ? ` (-${delta}%)` : ""} · {item.width}×{item.height}px
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(item.blob, item.outputName)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 self-end rounded-lg bg-[var(--ink-primary)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-primary)] sm:self-center"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <aside className="lg:col-span-4">
        <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Conversion Settings</h2>

          <div>
            <span className="block text-xs font-medium text-[var(--ink-secondary)]">Target Format</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { label: "WebP", value: "image/webp" as OutputImageFormat },
                { label: "JPG", value: "image/jpeg" as OutputImageFormat },
                { label: "PNG", value: "image/png" as OutputImageFormat },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTargetFormat(opt.value)}
                  className={`rounded-md border py-2 text-xs font-semibold ${
                    targetFormat === opt.value
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {targetFormat !== "image/png" && (
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="conv-quality" className="font-medium text-[var(--ink-secondary)]">
                  Encoding Quality
                </label>
                <span className="font-mono font-semibold tabular-nums">{quality}%</span>
              </div>
              <input
                id="conv-quality"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent-primary)]"
              />
            </div>
          )}

          <div>
            <label htmlFor="conv-maxw" className="block text-xs font-medium text-[var(--ink-secondary)]">
              Max Width (px, optional)
            </label>
            <input
              id="conv-maxw"
              type="number"
              min={50}
              placeholder="Original width"
              value={maxWidth}
              onChange={(e) => setMaxWidth(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm"
            />
          </div>

          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={() => void runConversion(files)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{files.length > 0 ? "Re-convert Files" : "Upload Images First"}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
