import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { ExactKbCompressor } from "@/components/tools/ExactKbCompressor";

export const metadata: Metadata = {
  title: "Compress Image to 20KB — Signatures & Portal Uploads",
  description:
    "Shrink signatures, thumbprints, and small ID photos under 20KB offline in your browser while keeping ink strokes legible.",
  alternates: { canonical: "/compress-to-20kb" },
};

export default function CompressTo20KbPage() {
  return (
    <ToolPageShell
      slug="compress-to-20kb"
      title="Compress Image to 20KB"
      subtitle="Built for strict 20KB digital signature, thumbprint, and compact portal thumbnail limits—100% browser-based with zero uploads."
      categoryLabel="Image Tools"
      adSlotId="tool-20kb"
      steps={[
        {
          title: "Drop your signature or small ID scan",
          detail:
            "For best clarity under 20 KB, crop tightly around your signature on plain white paper before compressing.",
        },
        {
          title: "Auto-tune to ≤ 20 KB",
          detail:
            "PressFile optimizes JPEG quality and automatically steps down oversized camera dimensions until the image fits cleanly under 20 KB.",
        },
        {
          title: "Inspect preview & download",
          detail:
            "Verify that ink strokes remain dark and readable in the preview thumbnail, then download your final file.",
        },
      ]}
      specs={[
        {
          label: "Target File Size",
          value: "≤ 20 KB (20,480 bytes)",
          notes: "Standard limit for exam signatures & thumb impressions.",
        },
        {
          label: "Best Output Format",
          value: "JPG",
          notes: "Compatible with virtually all government & education portals.",
        },
      ]}
      technicalNote="20KB leaves very little room for unnecessary white margins or 12-megapixel camera dimensions. PressFile automatically pairs proportional downscaling with binary-search JPEG encoding to preserve crisp contrast around ink strokes."
      faqs={[
        {
          question: "Why does my signature still look blurry at 20KB?",
          answer:
            "If the original photo includes a whole sheet of paper around a tiny signature, much of the 20KB budget is wasted on empty paper texture. Crop tightly around the signature first or use our Passport & ID Resizer (Signature Strip preset).",
        },
        {
          question: "Is it safe to compress my handwritten signature here?",
          answer:
            "Yes. Your signature image never leaves your device because processing runs entirely inside your local browser.",
        },
      ]}
    >
      <ExactKbCompressor defaultTargetKB={20} />
    </ToolPageShell>
  );
}
