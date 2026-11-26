export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  relatedToolHref: string;
  relatedToolLabel: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: "compress-image-under-50kb-without-blur",
    title: "How to Compress an Image Under 50KB Without Making It Blurry",
    description:
      "Learn why portals enforce 20KB–50KB file limits, how JPEG quality interacts with pixel dimensions, and how to keep text and faces sharp.",
    category: "Image Optimization",
    readTime: "4 min read",
    publishedAt: "2026-11-10",
    relatedToolHref: "/compress-to-50kb",
    relatedToolLabel: "Open 50KB Image Compressor",
    sections: [
      {
        heading: "Why naive compression ruins sharp photos",
        paragraphs: [
          "Most online portals for university admissions, government IDs, and job applications set strict 20KB or 50KB caps. When you take a photo on a modern phone, the original file is often 3,000 × 4,000 pixels and 4MB—nearly 80 times larger than allowed.",
          "If you force a 12-megapixel photo down to 50KB using quality reduction alone, the encoder has too little data per block. That creates heavy JPEG ringing artifacts around eyes, glasses, and handwritten signatures.",
        ],
      },
      {
        heading: "The two-step rule: dimension cap + binary-search quality",
        paragraphs: [
          "To stay sharp under 50KB, pixel dimensions must match the actual display size required by the form. A 600px-wide passport photo compressed at 78% JPEG quality looks noticeably cleaner than a 2400px-wide photo crushed to 12% quality.",
        ],
        bullets: [
          "For 50KB portrait photos: keep the longest side between 450px and 800px, then let quality settle between 70% and 88%.",
          "For 20KB signatures: crop tightly around the ink first, convert to JPEG or grayscale-like high-contrast framing, and cap width around 300px–450px.",
          "Avoid PNG for photographs under 100KB—PNG uses lossless compression, which rarely fits photos into 20KB–50KB limits.",
        ],
      },
      {
        heading: "Checklist before uploading to a form",
        paragraphs: [
          "Always open the downloaded output at 100% zoom before submitting an official form. Check that facial features or signature strokes remain crisp and verify the exact byte size in your file manager.",
        ],
      },
    ],
  },
  {
    slug: "passport-photo-dimensions-dpi-guide",
    title: "Passport & Exam Photo Dimensions Explained: mm, Inches, Pixels & DPI",
    description:
      "A practical reference converting 35×45mm, 2×2 inch, and portal pixel requirements into exact upload-ready dimensions.",
    category: "Document Prep",
    readTime: "5 min read",
    publishedAt: "2026-11-14",
    relatedToolHref: "/passport-photo-resizer",
    relatedToolLabel: "Open Passport Photo Resizer",
    sections: [
      {
        heading: "Understanding physical size vs. pixel dimensions",
        paragraphs: [
          "Digital images do not have a physical size on their own—they only have pixels. When an embassy or application guide asks for 35 × 45 mm or 2 × 2 inches, it assumes a print density, almost always 300 DPI (dots per inch).",
          "At 300 DPI, one inch equals 300 pixels and one millimeter equals roughly 11.81 pixels. Multiplying your required physical dimensions by 300 DPI gives the exact pixel canvas needed.",
        ],
        bullets: [
          "US Passport / Visa (2 × 2 inches @ 300 DPI): 600 × 600 px (1:1 square).",
          "UK / EU / Schengen / India Passport (35 × 45 mm @ 300 DPI): 413 × 531 px (7:9 aspect ratio).",
          "Standard Exam Portal Portrait: commonly 200 × 230 px or 300 × 375 px under 50KB.",
          "Standard Signature Strip: commonly 140 × 60 px or 300 × 100 px under 20KB.",
        ],
      },
      {
        heading: "Why aspect ratio matters more than raw megapixels",
        paragraphs: [
          "Modern smartphone cameras shoot at 4:3 or 16:9. If you squeeze a 4:3 photo directly into a 1:1 US passport box without cropping, faces look horizontally squished and automated biometric validators reject the upload immediately.",
          "Always crop to the target aspect ratio first—centering the head with clear margin above the hair—before resizing to final pixel dimensions.",
        ],
      },
    ],
  },
  {
    slug: "why-browser-side-pdf-tools-are-safer",
    title: "Why Client-Side Image & PDF Tools Protect Sensitive Documents",
    description:
      "What happens when you upload passports, tax PDFs, or bank statements to cloud converters—and how local browser processing eliminates that risk.",
    category: "Privacy & Architecture",
    readTime: "4 min read",
    publishedAt: "2026-11-18",
    relatedToolHref: "/merge-split-pdf",
    relatedToolLabel: "Open Merge & Split PDF Suite",
    sections: [
      {
        heading: "The hidden risk of server-side file converters",
        paragraphs: [
          "Most free PDF and image tools work by sending your files over the internet to a remote server, running a command-line utility in cloud storage, and returning a download link. Even services that promise deletion within an hour temporarily store copies in server memory, CDN caches, or error logs.",
          "For sensitive documents—passports, medical records, signed contracts, academic transcripts, or bank statements—unnecessary third-party uploads create avoidable exposure.",
        ],
      },
      {
        heading: "How browser-native processing works instead",
        paragraphs: [
          "Modern browsers ship with fast native graphics pipelines (HTML5 Canvas) and JavaScript/WebAssembly memory buffers capable of reading binary PDF structures and pixel arrays directly on your device.",
        ],
        bullets: [
          "Zero network upload: your file bytes stay inside local browser RAM and are released when you close the tab.",
          "Instant turnaround: no waiting in upload queues or server conversion backlogs.",
          "Works on restricted connections: large multi-megabyte files process immediately without consuming mobile upload bandwidth.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
