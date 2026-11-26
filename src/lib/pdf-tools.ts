export type PdfPageSize = "a4" | "letter" | "fit";
export type PdfOrientation = "auto" | "portrait" | "landscape";
export type PdfMargin = "none" | "small" | "comfortable";

const PAGE_POINTS: Record<"a4" | "letter", [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const MARGIN_POINTS: Record<PdfMargin, number> = {
  none: 0,
  small: 24,
  comfortable: 48,
};

function toPdfBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

async function fileToEmbeddableBytes(
  file: File
): Promise<{ bytes: ArrayBuffer; kind: "jpeg" | "png" }> {
  const type = file.type.toLowerCase();
  if (type === "image/jpeg" || type === "image/jpg") {
    return { bytes: await file.arrayBuffer(), kind: "jpeg" };
  }
  if (type === "image/png") {
    return { bytes: await file.arrayBuffer(), kind: "png" };
  }

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Unable to decode image "${file.name}".`));
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.drawImage(img, 0, 0);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG conversion failed."))), "image/png");
    });

    return { bytes: await pngBlob.arrayBuffer(), kind: "png" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function buildPdfFromImages(
  files: File[],
  options: {
    pageSize: PdfPageSize;
    orientation: PdfOrientation;
    margin: PdfMargin;
  }
): Promise<Blob> {
  if (files.length === 0) {
    throw new Error("Add at least one image to generate a PDF.");
  }

  const { PDFDocument } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();
  const margin = MARGIN_POINTS[options.margin];

  for (const file of files) {
    const { bytes, kind } = await fileToEmbeddableBytes(file);
    const embedded =
      kind === "jpeg" ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);

    const imgW = embedded.width;
    const imgH = embedded.height;

    if (options.pageSize === "fit") {
      const page = pdfDoc.addPage([imgW + margin * 2, imgH + margin * 2]);
      page.drawImage(embedded, {
        x: margin,
        y: margin,
        width: imgW,
        height: imgH,
      });
      continue;
    }

    const [baseW, baseH] = PAGE_POINTS[options.pageSize];
    const isLandscape =
      options.orientation === "landscape" ||
      (options.orientation === "auto" && imgW > imgH);

    const pageW = isLandscape ? baseH : baseW;
    const pageH = isLandscape ? baseW : baseH;
    const availW = Math.max(40, pageW - margin * 2);
    const availH = Math.max(40, pageH - margin * 2);

    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;

    const page = pdfDoc.addPage([pageW, pageH]);
    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return toPdfBlob(pdfBytes);
}

export async function inspectPdfPageCount(file: File): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

export async function mergePdfFiles(files: File[]): Promise<Blob> {
  if (files.length < 2) {
    throw new Error("Select at least two PDF files to merge.");
  }

  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const src = await PDFDocument.load(bytes);
    const copied = await merged.copyPages(src, src.getPageIndices());
    for (const page of copied) {
      merged.addPage(page);
    }
  }

  const outBytes = await merged.save();
  return toPdfBlob(outBytes);
}

/**
 * Parses human page ranges like "1-3, 5, 8-10" into sorted unique 0-based page indices.
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Enter page numbers or ranges (for example: 1-3, 5).");
  }

  const indices = new Set<number>();
  const parts = trimmed.split(",");

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;

    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > totalPages) {
        throw new Error(`Invalid range "${part}". Valid pages are 1–${totalPages}.`);
      }
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Invalid page "${part}". Valid pages are 1–${totalPages}.`);
      }
      indices.add(pageNum - 1);
    }
  }

  if (indices.size === 0) {
    throw new Error("No valid pages found in range.");
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export async function extractPdfPages(file: File, rangeInput: string): Promise<{ blob: Blob; pageCount: number }> {
  const { PDFDocument } = await import("pdf-lib");
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes);
  const totalPages = src.getPageCount();
  const indices = parsePageRange(rangeInput, totalPages);

  const outDoc = await PDFDocument.create();
  const pages = await outDoc.copyPages(src, indices);
  for (const page of pages) {
    outDoc.addPage(page);
  }

  const outBytes = await outDoc.save();
  return {
    blob: toPdfBlob(outBytes),
    pageCount: pages.length,
  };
}

export async function burstPdfToZip(file: File): Promise<{ zipBlob: Blob; pageCount: number }> {
  const [{ PDFDocument }, { default: JSZip }] = await Promise.all([
    import("pdf-lib"),
    import("jszip"),
  ]);
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes);
  const totalPages = src.getPageCount();
  const zip = new JSZip();
  const baseName = file.name.replace(/\.pdf$/i, "");

  for (let i = 0; i < totalPages; i++) {
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [i]);
    single.addPage(copied);
    const outBytes = await single.save();
    zip.file(`${baseName}-page-${String(i + 1).padStart(3, "0")}.pdf`, outBytes);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  return { zipBlob, pageCount: totalPages };
}
