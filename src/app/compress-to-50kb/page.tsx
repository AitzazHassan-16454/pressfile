import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { ExactKbCompressor } from "@/components/tools/ExactKbCompressor";

export const metadata: Metadata = {
  title: "Compress Image to 50KB Online — Crisp & Private",
  description:
    "Reduce any JPG, PNG, or WebP photo under 50KB cleanly for job applications, government portals, and university admissions without uploading your photo.",
  alternates: { canonical: "/compress-to-50kb" },
};

export default function CompressTo50KbPage() {
  return (
    <ToolPageShell
      slug="compress-to-50kb"
      title="Compress Image to 50KB"
      subtitle="Pre-set to a strict 50KB maximum for online job applications, visa forms, and university admission portals—processed privately on your device."
      categoryLabel="Image Tools"
      adSlotId="tool-50kb"
      steps={[
        {
          title: "Select or drop your photo",
          detail:
            "Upload your portrait or document scan directly from your phone or computer. Default target is pre-configured to 50 KB.",
        },
        {
          title: "Automatic sharpness-preserving fit",
          detail:
            "PressFile finds the highest JPEG quality that stays under 50 KB and only scales down oversized multi-megapixel dimensions when necessary.",
        },
        {
          title: "Check exact KB & download",
          detail:
            "Confirm the green 'Under 50 KB' verification badge and download your ready-to-upload JPG immediately.",
        },
      ]}
      specs={[
        {
          label: "Target File Size",
          value: "≤ 50 KB (51,200 bytes)",
          notes: "Meets strict portal byte caps automatically.",
        },
        {
          label: "Recommended Format",
          value: "JPG",
          notes: "Universally accepted across legacy and modern upload forms.",
        },
        {
          label: "Ideal Portrait Width",
          value: "400 px – 800 px",
          notes: "Prevents blurry block artifacts on faces.",
        },
      ]}
      technicalNote="When a 4MB smartphone portrait is compressed to 50KB without resizing, JPEG blocks become visible around eyes and collars. PressFile combines binary-search quality tuning with smart proportional downscaling so faces and text stay legible well within 50KB."
      faqs={[
        {
          question: "Will my photo exceed 50KB by a few bytes?",
          answer:
            "PressFile verifies the encoded Blob size in bytes against 51,200 bytes (50 KB) before displaying the result, ensuring it lands at or below 50 KB.",
        },
        {
          question: "Does this strip camera GPS/EXIF metadata?",
          answer:
            "Yes. Re-encoding through the HTML5 Canvas naturally removes embedded camera EXIF location tags and thumbnail bloat, reducing file size further and protecting privacy.",
        },
      ]}
    >
      <ExactKbCompressor defaultTargetKB={50} />
    </ToolPageShell>
  );
}
