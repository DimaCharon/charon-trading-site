"use client";

import type { HistoryItem } from "@/lib/types";
import { SIGNAL_MIN_PROBABILITY } from "@/lib/types";
import { IconCheck, IconGauge, IconHistory, IconTrash, IconX } from "./icons";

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

function StatsCard({ items }: { items: HistoryItem[] }) {
  const rated = items.filter((h) => h.feedback);
  if (rated.length === 0) return null;

  const wins = rated.filter((h) => h.feedback === "win").length;
  const winrate = Math.round((wins / rated.length) * 100);
  const avgProb = Math.round(rated.reduce((s, h) => s + h.analysis.probability, 0) / rated.length);
  const delta = avgProb - winrate;
  const calibration =
    delta >= 10
      ? `ИИ завышает уверенность на ~${delta} п. — бери только сигналы от ${SIGNAL_MIN_PROBABILITY}% и выше, слабые пропускай`
      : delta <= -5
        ? `ИИ скромничает (~${-delta} п.) — можно брать сигналы смелее`
        : `калибровка близка к честной — бери сигналы от ${SIGNAL_MIN_PROBABILITY}% и выше`;

  // винрейт по парам (только с ≥2 отметками)
  const byAsset = new Map<string, { rated: number; wins: number }>();
  for (const h of rated) {
    const key = h.analysis.asset.replace(/\s+/g, " ").trim().toUpperCase();
    const e = byAsset.get(key) ?? { rated: 0, wins: 0 };
    e.rated += 1;
    if (h.feedback === "win") e.wins += 1;
    byAsset.set(key, e);
  }
  const assetRows = [...byAsset.entries()]
    .filter(([, e]) => e.rated >= 2)
    .sort((a, b) => b[1].rated - a[1].rated)
    .slice(0, 4);

  return (
    <div className="glow-card mb-3 rounded-2xl p-4">
      <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold tracking-wide text-mist uppercase">
        <IconGauge className="size-4 text-accent" />
        Твоя статистика по отметкам
      </h3>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-line/60 bg-ink-900/60 px-3.5 py-3">
          <div className="text-[10px] tracking-wider text-mist/80 uppercase">Винрейт</div>
          <div className={`mt-1 text-lg font-black ${winrate >= 55 ? "text-long" : winrate >= 45 ? "text-gold" : "text-short"}`}>
            {wins} из {rated.length} ({winrate}%)
          </div>
        </div>
        <div className="rounded-xl border border-line/60 bg-ink-900/60 px-3.5 py-3">
          <div className="text-[10px] tracking-wider text-mist/80 uppercase">ИИ обещал в среднем</div>
          <div className="mt-1 text-lg font-black text-snow">{avgProb}%</div>
        </div>
        <div className="col-span-2 flex items-center rounded-xl border border-line/60 bg-ink-900/60 px-3.5 py-3">
          <p className="text-[12px] leading-relaxed text-mist">{calibration}</p>
        </div>
      </div>
      {assetRows.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {assetRows.map(([asset, e]) => {
            const wr = Math.round((e.wins / e.rated) * 100);
            return (
              <span
                key={asset}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  wr >= 55
                    ? "border-long/40 text-long"
                    : wr >= 45
                      ? "border-gold/40 text-gold"
                      : "border-short/40 text-short"
                }`}
              >
                {asset}: {e.wins}/{e.rated} ({wr}%)
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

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
      <StatsCard items={items} />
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
              {h.feedback && (
                <span
                  className={`absolute bottom-1.5 right-1.5 grid size-5 place-items-center rounded-md border bg-ink-950/85 ${
                    h.feedback === "win" ? "border-long/60 text-long" : "border-short/60 text-short"
                  }`}
                  title={h.feedback === "win" ? "сигнал зашёл" : "сигнал не зашёл"}
                >
                  {h.feedback === "win" ? (
                    <IconCheck className="size-3.5" />
                  ) : (
                    <IconX className="size-3.5" />
                  )}
                </span>
              )}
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
