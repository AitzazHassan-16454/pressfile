import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { MergeSplitPdfTool } from "@/components/tools/MergeSplitPdfTool";

export const metadata: Metadata = {
  title: "Merge & Split PDF Offline — Combine or Extract Pages Privately",
  description:
    "Merge multiple PDFs in order, extract custom page ranges (e.g. 1-3, 5), or split every page into a ZIP—100% locally in your browser.",
  alternates: { canonical: "/merge-split-pdf" },
};

export default function MergeSplitPdfPage() {
  return (
    <ToolPageShell
      slug="merge-split-pdf"
      title="Merge & Split PDF Suite"
      subtitle="Combine multiple PDF documents in custom order or extract specific page ranges locally inside browser memory—built for confidential paperwork."
      categoryLabel="PDF Tools"
      adSlotId="tool-pdf-suite"
      steps={[
        {
          title: "Choose Merge or Split mode",
          detail:
            "Switch tabs at the top depending on whether you want to combine multiple PDFs or extract pages from one document.",
        },
        {
          title: "Arrange files or specify page ranges",
          detail:
            "In Merge mode, reorder PDFs cleanly. In Split mode, type ranges like 1-3, 5, 8-10 or burst every page into individual PDFs.",
        },
        {
          title: "Export instantly",
          detail:
            "Download your merged PDF, extracted page selection, or split-pages ZIP right away.",
        },
      ]}
      specs={[
        {
          label: "Page Range Syntax",
          value: "1-3, 5, 8-10",
          notes: "Combines contiguous ranges and single pages in sorted order.",
        },
        {
          label: "Burst Mode",
          value: "1 PDF per page (ZIP)",
          notes: "Exports zero-padded filenames like doc-page-001.pdf.",
        },
      ]}
      technicalNote="PDF merging and splitting copy original PDF page trees and vector streams directly via pdf-lib without rasterizing text into blurry images—meaning selectable text and vector graphics remain sharp."
      faqs={[
        {
          question: "Will merged or split PDFs lose text selectability?",
          answer:
            "No. PressFile copies native PDF page objects rather than converting pages to images, preserving selectable text, links, and vector clarity.",
        },
        {
          question: "Why can't an encrypted PDF be opened?",
          answer:
            "Password-protected PDFs restrict page-tree reading unless unlocked first. Unprotected standard PDFs open immediately.",
        },
      ]}
    >
      <MergeSplitPdfTool />
    </ToolPageShell>
  );
}
