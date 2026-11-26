import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { ImageConverter } from "@/components/tools/ImageConverter";

export const metadata: Metadata = {
  title: "WebP, PNG & JPG Batch Converter — Offline Browser Tool",
  description:
    "Convert images between WebP, JPG, and PNG offline with quality tuning, optional max-width resizing, and batch ZIP download.",
  alternates: { canonical: "/image-converter" },
};

export default function ImageConverterPage() {
  return (
    <ToolPageShell
      slug="image-converter"
      title="WebP, PNG & JPG Converter"
      subtitle="Convert single or batch images cleanly between WebP, JPEG, and PNG locally in your browser with optional resizing and ZIP export."
      categoryLabel="Image Tools"
      adSlotId="tool-converter"
      steps={[
        {
          title: "Pick target format & quality",
          detail:
            "Select WebP for smallest website payloads, JPG for universal compatibility, or PNG for lossless transparency.",
        },
        {
          title: "Drop one or multiple files",
          detail:
            "All images convert immediately on your device using native browser encoding.",
        },
        {
          title: "Download files or ZIP bundle",
          detail:
            "Save converted images one by one or bundle the entire batch into a single ZIP file.",
        },
      ]}
      specs={[
        {
          label: "WebP (Q80–Q85)",
          value: "25%–35% smaller than JPG",
          notes: "Ideal for websites, portfolios, and fast page speed.",
        },
        {
          label: "JPG (Q85–Q92)",
          value: "Universal compatibility",
          notes: "Best for forms, email attachments, and print shops.",
        },
        {
          label: "PNG",
          value: "Lossless + Alpha",
          notes: "Best for UI screenshots, logos, and sharp diagrams.",
        },
      ]}
      technicalNote="When converting transparent PNG or WebP images to JPG, PressFile automatically composites transparency onto a clean white background so dark logos or cutouts do not turn black."
      faqs={[
        {
          question: "Does converting WebP to JPG reduce quality?",
          answer:
            "At 85%–92% quality, converted JPGs look virtually identical to the original WebP while opening smoothly in older desktop apps and upload forms.",
        },
        {
          question: "Is there any limit on how many images I can convert?",
          answer:
            "No hard cap—conversion runs using your own device memory with zero server queues.",
        },
      ]}
    >
      <ImageConverter />
    </ToolPageShell>
  );
}
