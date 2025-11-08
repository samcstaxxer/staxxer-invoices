"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type FileDropzoneProps = {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
};

export function FileDropzone({ onFilesSelected, accept }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    onFilesSelected(Array.from(fileList));
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/40 px-6 py-12 text-center transition focus:outline-none focus:ring-2 focus:ring-primary/40",
        isDragging && "border-primary bg-primary/5",
      )}
      role="button"
      tabIndex={0}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
    >
      <div className="flex flex-col items-center gap-2">
        <p className="text-sm font-medium text-foreground">
          Drag & drop your invoices here
        </p>
        <p className="text-xs text-muted-foreground">
          Supports PDF, JPG, or PNG files. You can select multiple files at once.
        </p>
      </div>
      <Button type="button" variant="outline" size="sm">
        Browse files
      </Button>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        multiple
        onChange={(event) => handleFiles(event.target.files)}
      />
    </div>
  );
}

