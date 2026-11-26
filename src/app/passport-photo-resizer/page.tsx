import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { PassportResizer } from "@/components/tools/PassportResizer";

export const metadata: Metadata = {
  title: "Passport & ID Photo Resizer (35×45mm, 2×2 in, Exam Portals)",
  description:
    "Crop and resize passport, visa, and exam application photos to exact 35×45mm, 2×2 inch, or custom pixel dimensions with optional KB size limits.",
  alternates: { canonical: "/passport-photo-resizer" },
};

export default function PassportPhotoResizerPage() {
  return (
    <ToolPageShell
      slug="passport-photo-resizer"
      title="Passport & ID Photo Resizer"
      subtitle="Frame and resize portraits or signatures to official 300 DPI passport standards (35×45mm, 2×2 inch) or portal pixel dimensions with optional KB limits."
      categoryLabel="Image Tools"
      adSlotId="tool-passport"
      steps={[
        {
          title: "Choose an official preset or custom pixel size",
          detail:
            "Pick UK/EU/India 35×45mm (413×531px), US 2×2 inch (600×600px), Exam Portrait (200×230px), Signature Strip, or enter custom dimensions.",
        },
        {
          title: "Adjust zoom and framing",
          detail:
            "Center the head and shoulders cleanly inside the live aspect-ratio preview using the Zoom and Horizontal/Vertical framing sliders.",
        },
        {
          title: "Set optional max KB and download",
          detail:
            "Leave Max File Size blank for highest quality, or enter 50KB / 20KB if your application form enforces a strict file size limit.",
        },
      ]}
      specs={[
        {
          label: "UK / EU / Schengen / India Passport",
          value: "413 × 531 px",
          notes: "Exact equivalent of 35 × 45 mm at 300 DPI.",
        },
        {
          label: "US Passport & Visa",
          value: "600 × 600 px",
          notes: "Exact equivalent of 2 × 2 inches at 300 DPI (1:1).",
        },
        {
          label: "Common Exam Portal Photo",
          value: "200 × 230 px",
          notes: "Typically paired with a 20KB–50KB file size cap.",
        },
        {
          label: "Signature Strip",
          value: "300 × 100 px",
          notes: "Clean horizontal framing under 20KB.",
        },
      ]}
      technicalNote="PressFile calculates cover-fit crop geometry directly on an offscreen HTML5 Canvas at exact pixel resolution—so faces are never squished or stretched when converting 4:3 or 16:9 smartphone photos into 1:1 or 7:9 biometric ratios."
      faqs={[
        {
          question: "How are 35×45mm and 2×2 inch converted to pixels?",
          answer:
            "Official print and biometric systems standardize on 300 DPI (dots per inch). At 300 DPI, 2×2 inches equals 600×600 pixels, and 35×45mm equals 413×531 pixels.",
        },
        {
          question: "Can I resize and compress to under 50KB in one step?",
          answer:
            "Yes. Simply type 50 in the Max File Size (KB) field while selecting JPG format, and the exported photo will match both the exact pixel dimensions and the 50KB cap.",
        },
      ]}
    >
      <PassportResizer />
    </ToolPageShell>
  );
}
