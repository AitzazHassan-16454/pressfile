import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { ImagesToPdfTool } from "@/components/tools/ImagesToPdfTool";

export const metadata: Metadata = {
  title: "Images to PDF Converter — A4, Letter & Fit to Image Offline",
  description:
    "Combine JPG, PNG, and WebP photos or document scans into a clean multi-page PDF locally in your browser.",
  alternates: { canonical: "/images-to-pdf" },
};

export default function ImagesToPdfPage() {
  return (
    <ToolPageShell
      slug="images-to-pdf"
      title="Images to PDF Builder"
      subtitle="Combine document scans, receipts, or photos into a crisp multi-page PDF with A4, US Letter, or exact-fit page sizing—without uploading anything."
      categoryLabel="PDF Tools"
      adSlotId="tool-img-pdf"
      steps={[
        {
          title: "Add your images",
          detail:
            "Select JPG, PNG, or WebP files. WebP files are automatically converted to lossless PNG inside browser memory before embedding.",
        },
        {
          title: "Arrange page sequence",
          detail:
            "Use the up and down controls to place each scan or photo in the exact order needed.",
        },
        {
          title: "Choose page size & download PDF",
          detail:
            "Pick A4, US Letter, or Fit to Image, choose margins, and download your compiled PDF immediately.",
        },
      ]}
      specs={[
        {
          label: "A4 Standard",
          value: "595 × 842 pt (210 × 297 mm)",
          notes: "Standard academic & international document format.",
        },
        {
          label: "US Letter",
          value: "612 × 792 pt (8.5 × 11 in)",
          notes: "Standard North American office print size.",
        },
        {
          label: "Fit to Image",
          value: "Native image dimensions",
          notes: "Zero cropping or letterboxing around mixed aspect ratios.",
        },
      ]}
      technicalNote="PressFile builds standard PDF 1.7 documents directly in JavaScript memory using pdf-lib, preserving original JPEG compression without double-encoding camera scans."
      faqs={[
        {
          question: "Can I mix portrait and landscape photos in one PDF?",
          answer:
            "Yes. Leave Orientation set to Auto and PressFile matches each page's orientation to its image automatically.",
        },
        {
          question: "Are scanned IDs or receipts sent to the cloud?",
          answer:
            "Never. The entire PDF assembly happens offline inside your browser.",
        },
      ]}
    >
      <ImagesToPdfTool />
    </ToolPageShell>
  );
}
