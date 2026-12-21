"use client";

import type { HistoryItem } from "@/lib/types";
import { IconHistory, IconTrash } from "./icons";

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "только что";
  if (s < 3600) return `${Math.floor(s / 60)} мин назад`;
  if (s < 86400) return `${Math.floor(s / 3600)} ч назад`;
  return `${Math.floor(s / 86400)} дн назад`;
}

const dirCls = (d: string) =>
  d === "LONG"
    ? "border-long/40 text-long"
    : d === "SHORT"
      ? "border-short/40 text-short"
      : "border-gold/40 text-gold";

export function HistoryPanel({
  items,
  onOpen,
  onClear,
}: {
  items: HistoryItem[];
  onOpen: (item: HistoryItem) => void;
  onClear: () => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="animate-fade-up">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="flex items-center gap-2 text-sm font-bold text-snow">
          <IconHistory className="size-4 text-accent" />
          История анализов
          <span className="rounded-full border border-line px-2 py-px text-[10px] text-mist">
            {items.length}
          </span>
        </h2>
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-[11px] text-mist transition hover:text-short"
        >
          <IconTrash className="size-3.5" />
          Очистить
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((h) => (
          <button
            key={h.id}
            onClick={() => onOpen(h)}
            className="glow-card glow-card-hover group overflow-hidden rounded-2xl text-left"
          >
            <div className="relative h-24 overflow-hidden border-b border-line/50 bg-ink-950">
              {h.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={h.thumb} alt={h.analysis.asset} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-mist/40">график</div>
              )}
              <span
                className={`absolute top-1.5 right-1.5 rounded-lg border bg-ink-950/80 px-1.5 py-0.5 text-[10px] font-bold ${dirCls(h.analysis.direction)}`}
              >
                {h.analysis.direction === "WAIT" ? "WAIT" : h.analysis.direction} {h.analysis.probability}%
              </span>
            </div>
            <div className="p-3">
              <div className="truncate text-[13px] font-semibold text-snow">
                {h.analysis.asset}
              </div>
              <div className="mt-0.5 text-[10.5px] text-mist">
                {h.analysis.timeframe} · {timeAgo(h.createdAt)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
