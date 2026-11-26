"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import {
  OutputImageFormat,
  formatBytes,
  loadImageElement,
  renderPassportPhoto,
  triggerBlobDownload,
} from "@/lib/image-tools";

interface PassportPreset {
  id: string;
  label: string;
  subtitle: string;
  width: number;
  height: number;
  defaultMaxKB?: number;
}

const PRESETS: PassportPreset[] = [
  {
    id: "eu-uk-in",
    label: "35 × 45 mm (300 DPI)",
    subtitle: "UK, EU, Schengen, India Passport",
    width: 413,
    height: 531,
  },
  {
    id: "us-2x2",
    label: "2 × 2 inch (300 DPI)",
    subtitle: "US Passport & Visa Square",
    width: 600,
    height: 600,
  },
  {
    id: "exam-portal",
    label: "Exam Portrait (200 × 230 px)",
    subtitle: "Gov / SSC / Admission Portals",
    width: 200,
    height: 230,
    defaultMaxKB: 50,
  },
  {
    id: "signature",
    label: "Signature Strip (300 × 100 px)",
    subtitle: "Application Signature Box",
    width: 300,
    height: 100,
    defaultMaxKB: 20,
  },
  {
    id: "custom",
    label: "Custom Dimensions",
    subtitle: "Set exact pixel width & height",
    width: 500,
    height: 500,
  },
];

const BG_SWATCHES = [
  { label: "Pure White", value: "#FFFFFF" },
  { label: "Soft Studio Blue", value: "#EAF2FA" },
  { label: "Light Neutral Gray", value: "#ECEEF1" },
];

export function PassportResizer() {
  const [presetId, setPresetId] = useState<string>("eu-uk-in");
  const [customW, setCustomW] = useState<number>(413);
  const [customH, setCustomH] = useState<number>(531);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>("#FFFFFF");
  const [format, setFormat] = useState<OutputImageFormat>("image/jpeg");
  const [maxKB, setMaxKB] = useState<string>("100");

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [qualityUsed, setQualityUsed] = useState<number>(94);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const prevUrlRef = useRef<string | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const targetWidth = presetId === "custom" ? Math.max(40, customW) : activePreset.width;
  const targetHeight = presetId === "custom" ? Math.max(40, customH) : activePreset.height;

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!loadedImg) return;
    let cancelled = false;

    const generate = async () => {
      setProcessing(true);
      setError(null);
      try {
        const parsedCap = maxKB.trim() ? Number(maxKB) : undefined;
        const result = await renderPassportPhoto(loadedImg, {
          targetWidth,
          targetHeight,
          zoom,
          offsetX,
          offsetY,
          backgroundColor: bgColor,
          mimeType: format,
          maxKB: parsedCap && parsedCap >= 5 ? parsedCap : undefined,
        });

        if (cancelled) {
          URL.revokeObjectURL(result.previewUrl);
          return;
        }

        if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
        prevUrlRef.current = result.previewUrl;
        setPreviewUrl(result.previewUrl);
        setOutputBlob(result.blob);
        setQualityUsed(result.qualityUsed);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to render photo.");
        }
      } finally {
        if (!cancelled) setProcessing(false);
      }
    };

    const timer = setTimeout(() => {
      void generate();
    }, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [loadedImg, targetWidth, targetHeight, zoom, offsetX, offsetY, bgColor, format, maxKB]);

  const handleSelectPreset = (preset: PassportPreset) => {
    setPresetId(preset.id);
    setCustomW(preset.width);
    setCustomH(preset.height);
    if (preset.defaultMaxKB) {
      setMaxKB(String(preset.defaultMaxKB));
    }
  };

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid JPG, PNG, or WebP photo.");
      return;
    }
    setError(null);
    try {
      const img = await loadImageElement(file);
      setSourceFile(file);
      setLoadedImg(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const handleDownload = () => {
    if (!outputBlob || !sourceFile) return;
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    const base = sourceFile.name.replace(/\.[^.]+$/, "");
    triggerBlobDownload(outputBlob, `${base}-${targetWidth}x${targetHeight}.${ext}`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Dropzone + Live Cropped Output */}
      <div className="space-y-5 lg:col-span-7">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp"
          multiple={false}
          onFiles={(f) => void handleFile(f)}
          title={sourceFile ? `Loaded: ${sourceFile.name}` : "Upload your portrait or signature"}
          subtitle="Adjust zoom and framing on the right. Final dimensions and aspect ratio update live."
          buttonLabel={sourceFile ? "Replace photo" : "Select photo"}
          compact={Boolean(sourceFile)}
        />

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Output Preview
              </h2>
              <p className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                {targetWidth} × {targetHeight} px
                {outputBlob ? ` · ${formatBytes(outputBlob.size)} · Q${qualityUsed}` : ""}
              </p>
            </div>
            {processing && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Updating
              </span>
            )}
          </div>

          <div className="mt-5 flex min-h-[280px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)]/60 p-6">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Resized passport or ID preview"
                className="max-h-[340px] w-auto rounded border border-[var(--border-strong)] bg-white shadow-sm"
              />
            ) : (
              <p className="max-w-xs text-center text-sm text-[var(--ink-muted)]">
                Upload a photo above to preview exact {targetWidth}×{targetHeight}px framing.
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={!outputBlob}
              onClick={handleDownload}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Ready Photo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Preset & Framing Controls */}
      <aside className="lg:col-span-5">
        <div className="space-y-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Official Size Presets
            </h2>
            <div className="mt-2.5 grid gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    presetId === preset.id
                      ? "border-[var(--ink-primary)] bg-[var(--bg-well)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-paper)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-[var(--ink-secondary)]">
                      {preset.subtitle}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {preset.width}×{preset.height}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {presetId === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="custom-w" className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Width (px)
                </label>
                <input
                  id="custom-w"
                  type="number"
                  min={40}
                  max={4000}
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="custom-h" className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Height (px)
                </label>
                <input
                  id="custom-h"
                  type="number"
                  min={40}
                  max={4000}
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          )}

          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="zoom-range" className="font-medium text-[var(--ink-secondary)]">
                  Zoom
                </label>
                <span className="font-mono text-[var(--ink-primary)] tabular-nums">{zoom.toFixed(2)}×</span>
              </div>
              <input
                id="zoom-range"
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="pan-x-range" className="font-medium text-[var(--ink-secondary)]">
                  Horizontal Framing
                </label>
                <span className="font-mono text-[var(--ink-primary)] tabular-nums">{Math.round(offsetX * 100)}%</span>
              </div>
              <input
                id="pan-x-range"
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="pan-y-range" className="font-medium text-[var(--ink-secondary)]">
                  Vertical Framing
                </label>
                <span className="font-mono text-[var(--ink-primary)] tabular-nums">{Math.round(offsetY * 100)}%</span>
              </div>
              <input
                id="pan-y-range"
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-4">
            <div>
              <label htmlFor="passport-format" className="block text-xs font-medium text-[var(--ink-secondary)]">
                Format
              </label>
              <select
                id="passport-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputImageFormat)}
                className="mt-1 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            <div>
              <label htmlFor="passport-max-kb" className="block text-xs font-medium text-[var(--ink-secondary)]">
                Max File Size (KB)
              </label>
              <input
                id="passport-max-kb"
                type="number"
                min={5}
                placeholder="Optional"
                value={maxKB}
                onChange={(e) => setMaxKB(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-2.5 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--ink-secondary)]">
              Matte / Transparent Fill Color
            </span>
            <div className="mt-2 flex gap-2">
              {BG_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => setBgColor(swatch.value)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs ${
                    bgColor === swatch.value
                      ? "border-[var(--ink-primary)] bg-[var(--bg-well)] font-medium"
                      : "border-[var(--border-hairline)]"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.label.split(" ")[1]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
