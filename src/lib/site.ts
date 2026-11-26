export const SITE_CONFIG = {
  name: "PressFile",
  tagline: "Precision Image & PDF Preparation — 100% Local in Your Browser",
  description:
    "Compress images to exact KB limits (20KB, 50KB, 100KB), resize passport and exam photos, convert formats, and merge or split PDFs without uploading files to any server.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://pressfile.tools",
  contactEmail: "support@pressfile.tools",
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  twitterHandle: "@pressfiletools",
};

export interface ToolMeta {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  category: "image" | "pdf";
  badge: string;
  summary: string;
  keywords: string[];
  presets?: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    slug: "compress-image-to-kb",
    href: "/compress-image-to-kb",
    title: "Compress Image to Exact KB",
    shortTitle: "Exact KB Compressor",
    category: "image",
    badge: "Most Popular",
    summary:
      "Shrink JPG, PNG, or WebP photos cleanly under 20KB, 50KB, 100KB, or any custom file size using binary-search quality tuning.",
    keywords: [
      "compress image to kb",
      "reduce image size in kb",
      "image compressor exact kb",
      "compress jpg to 50kb",
    ],
    presets: ["20 KB", "50 KB", "100 KB", "200 KB"],
  },
  {
    slug: "compress-to-50kb",
    href: "/compress-to-50kb",
    title: "Compress Image to 50KB",
    shortTitle: "Compress to 50KB",
    category: "image",
    badge: "Exam & Form Ready",
    summary:
      "Pre-configured 50KB image compressor built for government portals, university admissions, and job application forms.",
    keywords: [
      "compress image to 50kb",
      "resize photo to 50kb",
      "reduce jpg under 50kb",
    ],
    presets: ["50 KB Target", "Batch ZIP"],
  },
  {
    slug: "compress-to-20kb",
    href: "/compress-to-20kb",
    title: "Compress Image to 20KB",
    shortTitle: "Compress to 20KB",
    category: "image",
    badge: "Signature & ID",
    summary:
      "Hit strict 20KB limits for digital signatures, thumbprints, and compact ID uploads while preserving legibility.",
    keywords: [
      "compress image to 20kb",
      "signature compressor 20kb",
      "reduce image to 20kb",
    ],
    presets: ["20 KB Target", "Auto Scale"],
  },
  {
    slug: "passport-photo-resizer",
    href: "/passport-photo-resizer",
    title: "Passport & ID Photo Resizer",
    shortTitle: "Passport & ID Resizer",
    category: "image",
    badge: "300 DPI Presets",
    summary:
      "Crop and resize photos to official passport, visa, and exam portal dimensions (35×45mm, 2×2 in, 200×230px) with optional KB limits.",
    keywords: [
      "passport photo resizer",
      "35x45mm photo maker",
      "2x2 inch photo resize",
      "exam photo resizer",
    ],
    presets: ["35×45 mm", "2×2 inch", "200×230 px"],
  },
  {
    slug: "image-converter",
    href: "/image-converter",
    title: "WebP, PNG & JPG Converter",
    shortTitle: "Format Converter",
    category: "image",
    badge: "Batch ZIP",
    summary:
      "Convert images offline between WebP, JPEG, and PNG with quality control, max-width capping, and instant ZIP download.",
    keywords: [
      "webp to jpg converter",
      "png to webp",
      "batch image converter offline",
    ],
    presets: ["WebP", "JPG", "PNG"],
  },
  {
    slug: "images-to-pdf",
    href: "/images-to-pdf",
    title: "Images to PDF Builder",
    shortTitle: "Images to PDF",
    category: "pdf",
    badge: "A4 & Letter",
    summary:
      "Combine scans, receipts, and photos into a single crisp PDF with custom page sizes, margins, and drag-free ordering.",
    keywords: [
      "images to pdf",
      "jpg to pdf offline",
      "combine photos into pdf",
    ],
    presets: ["A4", "US Letter", "Fit Image"],
  },
  {
    slug: "merge-split-pdf",
    href: "/merge-split-pdf",
    title: "Merge & Split PDF Suite",
    shortTitle: "Merge & Split PDF",
    category: "pdf",
    badge: "Zero Upload",
    summary:
      "Merge multiple PDF documents in order or extract specific page ranges locally inside browser memory.",
    keywords: [
      "merge pdf offline",
      "split pdf pages",
      "extract pages from pdf",
      "private pdf combiner",
    ],
    presets: ["Merge PDFs", "Page Ranges", "Burst ZIP"],
  },
];

export const NAV_LINKS = [
  { label: "Exact KB", href: "/compress-image-to-kb" },
  { label: "Passport & ID", href: "/passport-photo-resizer" },
  { label: "Convert", href: "/image-converter" },
  { label: "Images to PDF", href: "/images-to-pdf" },
  { label: "Merge & Split PDF", href: "/merge-split-pdf" },
  { label: "Guides", href: "/guides" },
];
