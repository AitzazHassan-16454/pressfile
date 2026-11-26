export type OutputImageFormat = "image/jpeg" | "image/webp" | "image/png";

export interface CompressedImageResult {
  id: string;
  originalName: string;
  outputName: string;
  originalBytes: number;
  outputBytes: number;
  width: number;
  height: number;
  mimeType: OutputImageFormat;
  blob: Blob;
  previewUrl: string;
  qualityUsed: number;
  hitTarget: boolean;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function savingsPercent(originalBytes: number, outputBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round(((originalBytes - outputBytes) / originalBytes) * 100);
}

export function extensionForMime(mime: OutputImageFormat): string {
  if (mime === "image/webp") return "webp";
  if (mime === "image/png") return "png";
  return "jpg";
}

export function replaceFileExtension(filename: string, ext: string): string {
  const dot = filename.lastIndexOf(".");
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  return `${base}.${ext}`;
}

export type DecodedImageSource = ImageBitmap | HTMLImageElement;

function getSourceDimensions(src: DecodedImageSource): { width: number; height: number } {
  if ("naturalWidth" in src) {
    return { width: src.naturalWidth, height: src.naturalHeight };
  }
  return { width: src.width, height: src.height };
}

function closeDecodedSource(src: DecodedImageSource): void {
  if ("close" in src && typeof src.close === "function") {
    src.close();
  }
}

export async function loadImageSource(file: File): Promise<DecodedImageSource> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {
      // Fallback to HTMLImageElement for formats/browsers that fail createImageBitmap
    }
  }
  return loadImageElement(file);
}

export async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Unable to decode "${file.name}" as an image.`));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function renderToCanvas(
  src: DecodedImageSource,
  width: number,
  height: number,
  fillBackground?: string
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable in this browser.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";

  if (fillBackground) {
    ctx.fillStyle = fillBackground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: OutputImageFormat,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Browser failed to encode the image."));
          return;
        }
        resolve(blob);
      },
      mime,
      mime === "image/png" ? undefined : quality
    );
  });
}

function smartStartMaxSide(targetKB: number, mime: OutputImageFormat): number | undefined {
  if (mime === "image/png") {
    if (targetKB <= 40) return 450;
    if (targetKB <= 100) return 750;
    return 1200;
  }
  if (targetKB <= 25) return 700;
  if (targetKB <= 60) return 1050;
  if (targetKB <= 150) return 1500;
  return undefined;
}

/**
 * Compresses an image file to fit cleanly at or under targetKB using a fast
 * smart-dimension starting cap + 5-step binary search over encoder quality.
 */
export async function compressImageToTargetKB(
  file: File,
  options: {
    targetKB: number;
    mimeType: OutputImageFormat;
    maxWidth?: number;
    allowDownscale?: boolean;
  }
): Promise<CompressedImageResult> {
  const src = await loadImageSource(file);

  try {
    const dims = getSourceDimensions(src);
    const targetBytes = Math.max(1024, Math.round(options.targetKB * 1024));
    const fillBg = options.mimeType === "image/jpeg" ? "#FFFFFF" : undefined;

    let width = dims.width;
    let height = dims.height;

    if (options.maxWidth && width > options.maxWidth) {
      const ratio = options.maxWidth / width;
      width = options.maxWidth;
      height = Math.max(1, Math.round(height * ratio));
    } else if (options.allowDownscale !== false) {
      // Skip slow multi-megapixel encodings when targetKB clearly requires smaller dimensions
      const heuristicCap = smartStartMaxSide(options.targetKB, options.mimeType);
      const longestSide = Math.max(width, height);
      if (heuristicCap && longestSide > heuristicCap) {
        const ratio = heuristicCap / longestSide;
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
      }
    }

    let bestBlob: Blob | null = null;
    let bestQuality = 0.92;
    let bestWidth = width;
    let bestHeight = height;

    const scaleSteps = options.allowDownscale === false ? [1] : [1, 0.78, 0.58, 0.42, 0.28];

    for (const scale of scaleSteps) {
      const curW = Math.max(40, Math.round(width * scale));
      const curH = Math.max(40, Math.round(height * scale));
      const canvas = renderToCanvas(src, curW, curH, fillBg);

      if (options.mimeType === "image/png") {
        const pngBlob = await canvasToBlob(canvas, "image/png");
        bestBlob = pngBlob;
        bestWidth = curW;
        bestHeight = curH;
        bestQuality = 1;
        if (pngBlob.size <= targetBytes) break;
        continue;
      }

      const highBlob = await canvasToBlob(canvas, options.mimeType, 0.92);
      if (highBlob.size <= targetBytes) {
        bestBlob = highBlob;
        bestWidth = curW;
        bestHeight = curH;
        bestQuality = 0.92;
        break;
      }

      const minQuality = 0.16;
      const lowBlob = await canvasToBlob(canvas, options.mimeType, minQuality);
      if (lowBlob.size > targetBytes && scale !== scaleSteps[scaleSteps.length - 1]) {
        bestBlob = lowBlob;
        bestWidth = curW;
        bestHeight = curH;
        bestQuality = minQuality;
        continue;
      }

      let lo = minQuality;
      let hi = 0.92;
      let candidate = lowBlob;
      let candidateQ = minQuality;

      for (let i = 0; i < 5; i++) {
        const mid = (lo + hi) / 2;
        const probe = await canvasToBlob(canvas, options.mimeType, mid);
        if (probe.size <= targetBytes) {
          candidate = probe;
          candidateQ = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }

      bestBlob = candidate;
      bestWidth = curW;
      bestHeight = curH;
      bestQuality = candidateQ;
      break;
    }

    if (!bestBlob) {
      throw new Error("Could not generate compressed output.");
    }

    const ext = extensionForMime(options.mimeType);
    return {
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      originalName: file.name,
      outputName: replaceFileExtension(`${file.name.replace(/\.[^.]+$/, "")}-${options.targetKB}kb`, ext),
      originalBytes: file.size,
      outputBytes: bestBlob.size,
      width: bestWidth,
      height: bestHeight,
      mimeType: options.mimeType,
      blob: bestBlob,
      previewUrl: URL.createObjectURL(bestBlob),
      qualityUsed: Math.round(bestQuality * 100),
      hitTarget: bestBlob.size <= targetBytes,
    };
  } finally {
    closeDecodedSource(src);
  }
}

/**
 * Converts an image file to the selected format and quality with optional max width.
 */
export async function convertImageFormat(
  file: File,
  options: {
    mimeType: OutputImageFormat;
    quality: number;
    maxWidth?: number;
  }
): Promise<CompressedImageResult> {
  const src = await loadImageSource(file);

  try {
    const dims = getSourceDimensions(src);
    let width = dims.width;
    let height = dims.height;

    if (options.maxWidth && width > options.maxWidth) {
      const ratio = options.maxWidth / width;
      width = options.maxWidth;
      height = Math.max(1, Math.round(height * ratio));
    }

    const fillBg = options.mimeType === "image/jpeg" ? "#FFFFFF" : undefined;
    const canvas = renderToCanvas(src, width, height, fillBg);
    const blob = await canvasToBlob(canvas, options.mimeType, options.quality);
    const ext = extensionForMime(options.mimeType);

    return {
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      originalName: file.name,
      outputName: replaceFileExtension(file.name, ext),
      originalBytes: file.size,
      outputBytes: blob.size,
      width,
      height,
      mimeType: options.mimeType,
      blob,
      previewUrl: URL.createObjectURL(blob),
      qualityUsed: options.mimeType === "image/png" ? 100 : Math.round(options.quality * 100),
      hitTarget: true,
    };
  } finally {
    closeDecodedSource(src);
  }
}

/**
 * Renders a passport/ID cropped image at exact target dimensions with pan/zoom and optional max KB cap.
 */
export async function renderPassportPhoto(
  img: HTMLImageElement,
  options: {
    targetWidth: number;
    targetHeight: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
    backgroundColor: string;
    mimeType: OutputImageFormat;
    maxKB?: number;
  }
): Promise<{ blob: Blob; previewUrl: string; qualityUsed: number }> {
  const canvas = document.createElement("canvas");
  canvas.width = options.targetWidth;
  canvas.height = options.targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.fillStyle = options.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const coverScale = Math.max(
    canvas.width / img.naturalWidth,
    canvas.height / img.naturalHeight
  );
  const drawW = img.naturalWidth * coverScale * options.zoom;
  const drawH = img.naturalHeight * coverScale * options.zoom;

  const extraX = Math.max(0, (drawW - canvas.width) / 2);
  const extraY = Math.max(0, (drawH - canvas.height) / 2);

  const drawX = (canvas.width - drawW) / 2 + options.offsetX * extraX;
  const drawY = (canvas.height - drawH) / 2 + options.offsetY * extraY;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  if (!options.maxKB || options.mimeType === "image/png") {
    const blob = await canvasToBlob(canvas, options.mimeType, 0.94);
    return {
      blob,
      previewUrl: URL.createObjectURL(blob),
      qualityUsed: options.mimeType === "image/png" ? 100 : 94,
    };
  }

  const targetBytes = Math.max(1024, Math.round(options.maxKB * 1024));
  const highBlob = await canvasToBlob(canvas, options.mimeType, 0.94);
  if (highBlob.size <= targetBytes) {
    return { blob: highBlob, previewUrl: URL.createObjectURL(highBlob), qualityUsed: 94 };
  }

  let lo = 0.14;
  let hi = 0.94;
  let bestBlob = await canvasToBlob(canvas, options.mimeType, lo);
  let bestQ = lo;

  for (let i = 0; i < 5; i++) {
    const mid = (lo + hi) / 2;
    const probe = await canvasToBlob(canvas, options.mimeType, mid);
    if (probe.size <= targetBytes) {
      bestBlob = probe;
      bestQ = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return {
    blob: bestBlob,
    previewUrl: URL.createObjectURL(bestBlob),
    qualityUsed: Math.round(bestQ * 100),
  };
}

export async function downloadFilesAsZip(
  items: { name: string; blob: Blob }[],
  zipFilename: string
): Promise<void> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const usedNames = new Set<string>();

  for (const item of items) {
    let finalName = item.name;
    let counter = 1;
    while (usedNames.has(finalName)) {
      const dot = item.name.lastIndexOf(".");
      const base = dot > 0 ? item.name.slice(0, dot) : item.name;
      const ext = dot > 0 ? item.name.slice(dot) : "";
      finalName = `${base}-${counter}${ext}`;
      counter++;
    }
    usedNames.add(finalName);
    zip.file(finalName, item.blob);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(zipBlob, zipFilename);
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
