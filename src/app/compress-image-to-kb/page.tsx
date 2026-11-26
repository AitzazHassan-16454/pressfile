import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { ExactKbCompressor } from "@/components/tools/ExactKbCompressor";

export const metadata: Metadata = {
  title: "Compress Image to Exact KB (20KB, 50KB, 100KB) Offline",
  description:
    "Reduce JPG, PNG, or WebP images under an exact KB target like 20KB, 50KB, 100KB, or 200KB cleanly in your browser with zero server uploads.",
  alternates: { canonical: "/compress-image-to-kb" },
};

export default function CompressImageToKbPage() {
  return (
    <ToolPageShell
      slug="compress-image-to-kb"
      title="Compress Image to Exact KB"
      subtitle="Specify an exact file-size limit in kilobytes (20KB, 50KB, 100KB, or custom) and compress single or batch photos locally in your browser."
      categoryLabel="Image Tools"
      adSlotId="tool-exact-kb"
      steps={[
        {
          title: "Pick your target KB cap",
          detail:
            "Select a quick preset (20KB, 50KB, 100KB, 200KB, 500KB) or type any custom KB limit required by your upload form.",
        },
        {
          title: "Drop one or multiple photos",
          detail:
            "PressFile runs a binary search over JPEG or WebP quality directly inside browser memory so you get the highest sharpness that still fits beneath your limit.",
        },
        {
          title: "Download individually or as a ZIP",
          detail:
            "Verify the exact output kilobytes and pixel dimensions in the list, then download single images or export all files in one ZIP archive.",
        },
      ]}
      specs={[
        {
          label: "Digital Signature / Thumbprint",
          value: "10 KB – 20 KB",
          notes: "Common requirement for exam and license portals.",
        },
        {
          label: "Passport / Exam Portrait",
          value: "20 KB – 50 KB",
          notes: "Standard cap for admission and recruitment applications.",
        },
        {
          label: "Scanned Certificate / ID Card",
          value: "100 KB – 200 KB",
          notes: "Keeps printed text and stamps readable.",
        },
        {
          label: "Web Blog / Product Photo",
          value: "80 KB – 150 KB (WebP)",
          notes: "Fast Core Web Vitals loading with crisp detail.",
        },
      ]}
      technicalNote="Unlike single-slider compressors that guess a random percentage, PressFile performs an 8-step binary search over encoder quality via the browser HTML5 Canvas API. If even low quality exceeds your target KB on a multi-megapixel original, it steps pixel dimensions down gradually and re-searches so details remain balanced."
      faqs={[
        {
          question: "Are my photos uploaded to a server during compression?",
          answer:
            "No. All decoding, resizing, and JPEG/WebP encoding happen strictly inside your browser tab using local memory. Nothing is sent over the network.",
        },
        {
          question: "Why should I use JPG instead of PNG for 20KB or 50KB limits?",
          answer:
            "PNG uses lossless compression, which preserves every pixel variation and produces large files for camera photos. Choosing JPG or WebP lets the encoder stay sharp under tight KB limits.",
        },
        {
          question: "Can I compress multiple images at once?",
          answer:
            "Yes. Drop a batch of images and PressFile processes every file to your target KB cap, then offers a one-click Download All ZIP button.",
        },
      ]}
    >
      <ExactKbCompressor defaultTargetKB={100} />
    </ToolPageShell>
  );
}
