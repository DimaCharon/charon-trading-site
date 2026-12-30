"use client";

import { useState } from "react";
import type { Analysis, Feedback } from "@/lib/types";
import { SIGNAL_MIN_PROBABILITY } from "@/lib/types";
import { Gauge } from "./Gauge";
import {
  IconAlert,
  IconArrowDown,
  IconArrowUp,
  IconChart,
  IconCheck,
  IconClock,
  IconCopy,
  IconGauge,
  IconKey,
  IconLayers,
  IconPattern,
  IconTarget,
  IconX,
} from "./icons";

const POCKET_EXPRIES = ["1 мин", "2 мин", "3 мин", "5 мин", "10 мин", "15 мин", "30 мин", "1 час"];

/** Находит подходящую экспирацию Pocket Option в строке duration от ИИ. */
function matchExpiry(raw: string): string | null {
  const s = raw.toLowerCase();
  if (s.includes("час") || s.includes("60")) return "1 час";
  const nums = s.match(/\d+/g)?.map(Number) ?? [];
  const hit = [30, 15, 10, 5, 3, 2, 1].find((n) => nums.includes(n));
  return hit ? `${hit} мин` : null;
}

const dirMeta = {
  LONG: {
    label: "LONG",
    sub: "покупка / лонг",
    cls: "bg-long/12 border-long/50 text-long long-glow",
    icon: IconArrowUp,
  },
  SHORT: {
    label: "SHORT",
    sub: "продажа / шорт",
    cls: "bg-short/12 border-short/50 text-short short-glow",
    icon: IconArrowDown,
  },
  WAIT: {
    label: "ЖДАТЬ",
    sub: "нет чёткого сигнала",
    cls: "bg-gold/10 border-gold/40 text-gold",
    icon: IconClock,
  },
} as const;

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: (p: { className?: string }) => React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glow-card rounded-2xl p-4 sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold tracking-wide text-mist uppercase">
        <Icon className="size-4 text-accent" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function KV({ k, v, accent }: { k: string; v: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-line/60 bg-ink-900/60 px-3.5 py-3">
      <div className="text-[10px] tracking-wider text-mist/80 uppercase">{k}</div>
      <div className={`mt-1 text-sm font-semibold ${accent ?? "text-snow"}`}>{v}</div>
    </div>
  );
}

export function AnalysisView({
  analysis: a,
  image,
  elapsedMs,
  model,
  demo,
  historyId,
  feedback,
  onFeedback,
  onNew,
  onOpenSettings,
}: {
  analysis: Analysis;
  image: string;
  elapsedMs: number;
  model: string;
  demo: boolean;
  historyId?: string | null;
  feedback?: Feedback | null;
  onFeedback?: (id: string, feedback: Feedback) => void;
  onNew: () => void;
  onOpenSettings: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showReasoning, setShowReasoning] = useState(true);
  const d = dirMeta[a.direction];
  const DirIcon = d.icon;
  const matched = a.direction === "WAIT" ? null : matchExpiry(a.duration);

  const planText = [
    `${a.asset} · ${a.timeframe} · цена: ${a.current_price}`,
    `Направление: ${a.direction} (вероятность ${a.probability}%, уверенность: ${a.confidence})`,
    `Тренд: ${a.trend}`,
    `Вход: ${a.entry} (${a.entry_type})`,
    `Стоп-лосс: ${a.stop_loss}`,
    ...a.take_profits.map((tp, i) => `TP${i + 1}: ${tp.level} (${tp.prob})`),
    `Риск/Прибыль: ${a.risk_reward} · Плечо: ${a.leverage}`,
    `На сколько открывать (экспирация Pocket Option): ${a.duration}${a.duration_note ? ` — ${a.duration_note}` : ""}`,
    a.patterns.length ? `Паттерны: ${a.patterns.join("; ")}` : "",
    `Анализ: ChartMind AI (${model}) — не финансовый совет`,
  ]
    .filter(Boolean)
    .join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid animate-fade-up gap-4 lg:grid-cols-[1.05fr_1fr]">
      {/* ------- screenshot ------- */}
      <div className="glow-card flex flex-col overflow-hidden rounded-3xl p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-snow">
            <IconChart className="size-4 text-accent" />
            {a.asset}
            <span className="rounded-md border border-line px-1.5 py-px text-[11px] text-mist">
              {a.timeframe}
            </span>
          </div>
          <span className="text-[11px] text-mist">
            {demo ? "демо" : `${(elapsedMs / 1000).toFixed(1)} сек · ${model}`}
          </span>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={`Скриншот ${a.asset}`} className="w-full object-contain" />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            onClick={onNew}
            className="accent-glow inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#5580ff] active:scale-95"
          >
            <IconArrowUp className="size-4 rotate-90" />
            Новый скрин
          </button>
          <button
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-[13px] text-mist transition hover:border-accent/60 hover:text-snow"
          >
            {copied ? <IconGauge className="size-4 text-long" /> : <IconCopy className="size-4" />}
            {copied ? "Скопировано" : "Скопировать план"}
          </button>
          {demo && (
            <button
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-[13px] text-gold transition hover:bg-gold/20"
            >
              <IconKey className="size-4" />
              Вставить ключ для живого анализа
            </button>
          )}
          {historyId && onFeedback && !demo && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-mist">Сигнал зашёл?</span>
              <button
                onClick={() => onFeedback(historyId, "win")}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition active:scale-95 ${
                  feedback === "win"
                    ? "border-long/60 bg-long/15 text-long"
                    : "border-line text-mist hover:border-long/50 hover:text-long"
                }`}
              >
                <IconCheck className="size-4" />
                Зашёл
              </button>
              <button
                onClick={() => onFeedback(historyId, "loss")}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition active:scale-95 ${
                  feedback === "loss"
                    ? "border-short/60 bg-short/15 text-short"
                    : "border-line text-mist hover:border-short/50 hover:text-short"
                }`}
              >
                <IconX className="size-4" />
                Не зашёл
              </button>
              {feedback && (
                <span className="text-[11px] text-mist/70">учтено в статистике</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ------- analysis rail ------- */}
      <div className="flex flex-col gap-4">
        {/* direction hero */}
        <div className={`glow-card relative overflow-hidden rounded-3xl border p-5 sm:p-6 ${d.cls}`}>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-current/40 bg-current/10">
                <DirIcon className="size-8" />
              </span>
              <div>
                <div className="text-[34px] leading-none font-black tracking-tight">{d.label}</div>
                <div className="mt-1.5 text-[13px] text-current/80">{d.sub}</div>
                <div className="mt-1 text-[11px] text-mist">
                  уверенность: {a.confidence} · волатильность: {a.volatility}
                </div>
                {a.direction !== "WAIT" && a.duration && a.duration !== "—" && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-current/40 bg-current/10 px-2.5 py-1 text-[12.5px] font-bold tracking-wide">
                    <IconClock className="size-3.5" />
                    открыть на {a.duration}
                  </div>
                )}
              </div>
            </div>
            <Gauge probability={a.probability} direction={a.direction} size={176} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full border border-current/30 px-2.5 py-1 text-current/90">
              тренд: {a.trend}
            </span>
            <span className="rounded-full border border-line px-2.5 py-1 text-mist">
              текущая цена: {a.current_price}
            </span>
          </div>
        </div>

        {/* quality gate: слабый сигнал — не входить */}
        {a.direction !== "WAIT" && a.probability < SIGNAL_MIN_PROBABILITY && (
          <div className="rounded-2xl border border-gold/40 bg-gold/5 p-4">
            <h3 className="flex items-center gap-2 text-[12px] font-bold tracking-wide text-gold uppercase">
              <IconAlert className="size-4" />
              Слабый сигнал ({a.probability}%) — лучше пропустить
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-snow/85">
              Порог — {SIGNAL_MIN_PROBABILITY}%: при выплате 92% такие сигналы статистически не
              окупаются. Пропусти и жди A+ сетап (тренд + уровень + подтверждающая свеча +
              индикаторы) — на них и рождается винрейт.
            </p>
          </div>
        )}

        {/* trade plan */}
        <Section icon={IconTarget} title="План сделки">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <KV k="Вход" v={a.entry} accent="text-snow" />
            <KV k="Тип входа" v={a.entry_type} />
            <KV k="Стоп-лосс" v={a.stop_loss} accent="text-short" />
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {a.take_profits.map((tp, i) => (
              <KV
                key={i}
                k={`Тейк-профит ${i + 1}`}
                v={tp.level}
                accent={i === 0 ? "text-long" : "text-snow"}
              />
            ))}
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <KV k="Риск / прибыль" v={a.risk_reward} accent="text-gold" />
            <KV k="Плечо" v={a.leverage} />
            <KV k="Результат тейков" v={a.take_profits.map((t) => t.prob).join(" · ") || "—"} />
          </div>
          {a.take_profits.some((t) => t.prob) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {a.take_profits.map(
                (tp, i) =>
                  tp.prob && (
                    <span
                      key={i}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] ${
                        tp.prob.includes("высок")
                          ? "border-long/40 text-long"
                          : tp.prob.includes("средн")
                            ? "border-gold/40 text-gold"
                            : "border-line text-mist"
                      }`}
                    >
                      TP{i + 1} {tp.level}: {tp.prob}
                    </span>
                  )
              )}
            </div>
          )}
        </Section>

        {/* duration / Pocket Option expiry */}
        <Section icon={IconClock} title={a.direction === "WAIT" ? "Ожидание подтверждения" : "Срок сценария"}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-center">
              <div className="text-2xl font-black text-accent">{a.direction === "WAIT" ? "—" : a.duration}</div>
              <div className="mt-0.5 text-[10px] text-mist">срок сделки · экспирация</div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[10px] font-semibold tracking-wider text-mist/70 uppercase">
                доступные сроки на Pocket Option
              </span>
              <div className="flex flex-wrap gap-1.5">
                {POCKET_EXPRIES.map((e) => (
                  <span
                    key={e}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      e === matched
                        ? "accent-glow border-accent/60 bg-accent/15 text-accent"
                        : "border-line/60 bg-ink-900/60 text-mist/80"
                    }`}
                  >
                    {e}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {a.duration_note && (
            <p className="mt-3 text-[13px] leading-relaxed text-mist">{a.duration_note}</p>
          )}
        </Section>

        {/* levels */}
        {(a.supports.length > 0 || a.resistances.length > 0) && (
          <Section icon={IconLayers} title="Ключевые уровни">
            <div className="grid gap-3 sm:grid-cols-2">
              {a.resistances.length > 0 && (
                <div className="rounded-xl border border-short/25 bg-short/5 p-3">
                  <div className="mb-2 text-[10px] font-bold tracking-wider text-short uppercase">
                    Сопротивления
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {a.resistances.map((r, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-short/30 bg-ink-900/70 px-2 py-1 font-mono text-[12px] text-short"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {a.supports.length > 0 && (
                <div className="rounded-xl border border-long/25 bg-long/5 p-3">
                  <div className="mb-2 text-[10px] font-bold tracking-wider text-long uppercase">
                    Поддержки
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {a.supports.map((s, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-long/30 bg-ink-900/70 px-2 py-1 font-mono text-[12px] text-long"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* patterns + indicators */}
        {(a.patterns.length > 0 || a.indicators.length > 0) && (
          <Section icon={IconPattern} title="Паттерны и индикаторы">
            {a.patterns.length > 0 && (
              <ul className="space-y-1.5">
                {a.patterns.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-[13px] text-snow">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {p}
                  </li>
                ))}
              </ul>
            )}
            {a.indicators.length > 0 && (
              <div className="mt-3 space-y-2 border-t border-line/50 pt-3">
                {a.indicators.map((ind, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-3 text-[12px]">
                    <span className="shrink-0 font-semibold text-mist">{ind.name}</span>
                    <span className="text-right text-snow/90">{ind.reading}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* reasoning */}
        {a.reasoning && (
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <button
              onClick={() => setShowReasoning((v) => !v)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <h3 className="flex items-center gap-2 text-[13px] font-bold tracking-wide text-mist uppercase">
                <IconGauge className="size-4 text-accent" />
                Разбор ИИ
              </h3>
              <span className="text-[11px] text-accent">{showReasoning ? "свернуть" : "раскрыть"}</span>
            </button>
            {showReasoning && (
              <p className="mt-3 text-[13px] leading-relaxed text-snow/85 whitespace-pre-line">
                {a.reasoning}
              </p>
            )}
          </div>
        )}

        {/* warnings */}
        {a.warnings.length > 0 && (
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
            <h3 className="mb-2 flex items-center gap-2 text-[12px] font-bold tracking-wide text-gold uppercase">
              <IconAlert className="size-4" />
              Риски и предупреждения
            </h3>
            <ul className="space-y-1.5">
              {a.warnings.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-[12.5px] text-snow/85">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="px-1 text-[11px] leading-relaxed text-mist/70">
          Не является финансовым советом. ИИ оценивает вероятности по скриншоту, но рынок может вести
          себя иначе. Управляй риском: не рискуй более 1–2% депозита на сделку.
        </p>
      </div>
    </div>
  );
}
