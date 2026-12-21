"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconBolt, IconKey, IconUpload } from "./icons";

export function UploadZone({
  onFile,
  onDemo,
  hasKey,
  onOpenSettings,
}: {
  onFile: (file: File) => void;
  onDemo: () => void;
  hasKey: boolean;
  onOpenSettings: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // global paste support (Ctrl+V anywhere on the page)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        const img = Array.from(files).find((f) => f.type.startsWith("image/"));
        if (img) {
          e.preventDefault();
          onFile(img);
        }
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [onFile]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = Array.from(e.dataTransfer.files).find((x) => x.type.startsWith("image/"));
      if (f) onFile(f);
    },
    [onFile]
  );

  return (
    <div className="animate-fade-up">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`dashed-upload glow-card group relative flex cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed px-6 py-14 text-center outline-none transition-all sm:py-20 ${
          dragging
            ? "scale-[1.01] border-accent bg-accent/10"
            : "border-line-bright/70 hover:border-accent/70 hover:bg-accent/5"
        }`}
      >
        <span
          className={`relative grid size-16 place-items-center rounded-2xl bg-accent/15 text-accent transition-transform group-hover:scale-110 ${
            dragging ? "scale-110 long-glow" : ""
          }`}
        >
          <IconUpload className="size-8" />
          <span className="absolute inset-0 rounded-2xl border border-accent/40 animate-pulse-ring" />
        </span>

        <div>
          <h2 className="text-xl font-bold text-snow sm:text-2xl">
            {dragging ? "Отпускай — начинаю анализ" : "Кидай скрин графика"}
          </h2>
          <p className="mt-2 text-sm text-mist">
            Перетащи файл · нажми для выбора · <span className="text-snow">Ctrl + V</span> прямо из
            буфера
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-mist">
          {["PNG", "JPG", "WEBP", "TradingView", "Bybit", "OKX", "Binance"].map((t) => (
            <span key={t} className="rounded-full border border-line px-2.5 py-0.5">
              {t}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>

      <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          onClick={onDemo}
          className="accent-glow inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580ff] active:scale-95"
        >
          <IconBolt className="size-4" />
          Демо без ключа
        </button>
        {!hasKey && (
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-mist transition hover:border-accent/60 hover:text-snow"
          >
            <IconKey className="size-4" />
            Вставить API-ключ Mistral
          </button>
        )}
      </div>
    </div>
  );
}
