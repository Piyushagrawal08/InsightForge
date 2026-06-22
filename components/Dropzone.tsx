"use client";

import { useCallback, useRef, useState } from "react";

export default function Dropzone({
  onFile,
  onSample,
  loading,
}: {
  onFile: (file: File) => void;
  onSample: () => void;
  loading: boolean;
}) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-16 text-center transition ${
          drag
            ? "border-brand-600 bg-brand-50 dark:bg-brand-600/10"
            : "border-slate-300 bg-white hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600/10 text-3xl">
          {loading ? "⏳" : "📊"}
        </div>
        <p className="text-lg font-semibold text-slate-900 dark:text-white">
          {loading ? "Analyzing your data…" : "Drag & drop your file here"}
        </p>
        <p className="muted mt-1 text-sm">
          or <span className="font-medium text-brand-600">browse</span> — CSV or
          Excel (.xlsx)
        </p>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <span className="muted text-sm">No file handy?</span>
        <button onClick={onSample} disabled={loading} className="btn-ghost py-2">
          Try sample dataset
        </button>
      </div>
      <p className="muted mt-4 text-center text-xs">
        🔒 Your file is processed entirely in your browser — nothing is uploaded
        to any server.
      </p>
    </div>
  );
}
