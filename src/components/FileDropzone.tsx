"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  subtitle: string;
  buttonLabel?: string;
  compact?: boolean;
}

export function FileDropzone({
  accept,
  multiple = true,
  onFiles,
  title,
  subtitle,
  buttonLabel = "Choose files",
  compact = false,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFileList(e.dataTransfer.files);
      }}
      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors ${
        compact ? "px-5 py-7" : "px-6 py-11"
      } ${
        dragging
          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
          : "border-[var(--border-strong)] bg-[var(--bg-well)]/60 hover:border-[var(--ink-secondary)]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFileList(e.target.files)}
        className="sr-only"
        aria-label={title}
      />

      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]">
        <UploadCloud className="h-5 w-5" aria-hidden="true" />
      </div>

      <p className="text-sm font-semibold text-[var(--ink-primary)] sm:text-base">{title}</p>
      <p className="mt-1 max-w-md text-xs text-[var(--ink-secondary)] sm:text-sm">{subtitle}</p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary)]"
      >
        {buttonLabel}
      </button>
    </div>
  );
}
