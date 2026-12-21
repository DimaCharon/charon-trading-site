"use client";

import { useEffect, useState } from "react";
import { LOADING_STAGES } from "@/lib/prompt";
import { IconX } from "./icons";

export interface RetryBanner {
  attempt: number; // номер неудавшейся попытки (с 1)
  total: number; // всего попыток
  waitMs: number; // пауза до повтора
  reason: string; // причина повтора
}

export function AnalyzingView({
  image,
  onCancel,
  deep,
  retry,
}: {
  image: string;
  onCancel: () => void;
  deep: boolean;
  retry: RetryBanner | null;
}) {
  const [stage, setStage] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [tick, setTick] = useState(0);
  const [prevRetry, setPrevRetry] = useState<RetryBanner | null>(retry);

  useEffect(() => {
    const st = setInterval(() => setStage((s) => Math.min(s + 1, LOADING_STAGES.length - 1)), 2600);
    const el = setInterval(() => setElapsed((v) => v + 0.1), 100);
    return () => {
      clearInterval(st);
      clearInterval(el);
    };
  }, []);

  // обратный отсчёт до автоповтора запроса при 429/сбоях:
  // секунд осталось = стартовая пауза − тики таймера (без setState в эффекте)
  if (retry !== prevRetry) {
    setPrevRetry(retry);
    setTick(0);
  }
  const retryLeft = retry ? Math.max(0, Math.ceil(retry.waitMs / 1000) - tick) : 0;

  useEffect(() => {
    if (!retry) return;
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [retry]);

  return (
    <div className="animate-fade-up">
      <div className="glow-card relative overflow-hidden rounded-3xl p-3 sm:p-4">
        <div className="relative overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Скриншот графика" className="max-h-[46vh] w-full object-contain" />
          {/* scan line */}
          <div
            className="animate-scan-line pointer-events-none absolute left-0 h-[3px] w-full"
            style={{
              background: "linear-gradient(90deg, transparent, #3d6bff 30%, #14e0a0 70%, transparent)",
              boxShadow: "0 0 18px 4px rgba(61,107,255,0.55)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />
        </div>
      </div>

      <div className="glow-card mt-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex size-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-3 rounded-full bg-accent" />
            </span>
            <div>
              <p className="text-sm font-semibold text-snow">
                {deep ? "Глубокий анализ графика" : "Анализ графика"}
              </p>
              <p className="text-[11px] text-mist">
                Pixtral читает свечи и структуру · {elapsed.toFixed(1)} сек
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs text-mist transition hover:border-short/60 hover:text-short"
          >
            <IconX className="size-3.5" />
            Отменить
          </button>
        </div>

        {retry && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5">
            <span className="mt-0.5 size-2 shrink-0 animate-pulse rounded-full bg-gold" />
            <p className="text-[12px] leading-relaxed text-gold">
              {retry.reason}. Жду и повторю запрос сам —{" "}
              {retryLeft > 0
                ? `осталось ${retryLeft} сек (попытка ${retry.attempt + 1} из ${retry.total}).`
                : `повторяю… (попытка ${retry.attempt + 1} из ${retry.total}).`}{" "}
              Страницу можно не закрывать.
            </p>
          </div>
        )}

        <ul className="mt-4 space-y-2.5">
          {LOADING_STAGES.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-[13px]">
              <span
                className={`grid size-5 place-items-center rounded-full border text-[10px] transition-all duration-500 ${
                  i < stage
                    ? "border-long/60 bg-long/15 text-long"
                    : i === stage
                      ? "animate-ticker border-accent bg-accent/15 text-accent"
                      : "border-line text-mist/50"
                }`}
              >
                {i < stage ? "✓" : i + 1}
              </span>
              <span className={i <= stage ? "text-snow" : "text-mist/60"}>{s}</span>
              {i === stage && (
                <span className="animate-shimmer ml-auto h-4 w-14 rounded-full" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
