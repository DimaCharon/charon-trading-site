"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { AnalysisView } from "@/components/AnalysisView";
import { AnalyzingView } from "@/components/AnalyzingView";
import { FeatureChips } from "@/components/FeatureChips";
import { Header } from "@/components/Header";
import { HistoryPanel } from "@/components/HistoryPanel";
import { SettingsModal } from "@/components/SettingsModal";
import { Sidebar } from "@/components/Sidebar";
import { UploadZone } from "@/components/UploadZone";
import { DEMO_ANALYSIS } from "@/lib/demo";
import {
  analyzeWithMistral,
  prepareImage,
  store,
  type PreparedImage,
  type RetryInfo,
} from "@/lib/mistral";
import {
  DEFAULT_MODEL,
  isKnownModel,
  type Analysis,
  type AnalysisMode,
  type Feedback,
  type HistoryItem,
} from "@/lib/types";

// static assets must be prefixed with the deployment base path (GitHub Pages)
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DEMO_CHART = `${BASE_PATH}/demo-chart.png`;

const EMPTY_HISTORY: HistoryItem[] = [];

type Phase =
  | { kind: "idle" }
  | { kind: "analyzing"; image: string; deep: boolean }
  | {
      kind: "done";
      analysis: Analysis;
      image: string;
      elapsedMs: number;
      model: string;
      demo: boolean;
      historyId: string | null;
      feedback: Feedback | null;
    };

export default function Page() {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState<RetryInfo | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // persisted state via external store (localStorage) — no effects needed
  const apiKey = useSyncExternalStore(
    store.subscribe,
    () => store.getKey(),
    () => ""
  );
  const model = useSyncExternalStore(
    store.subscribe,
    () => {
      const m = store.getModel();
      // pixtral-large удалён из API — если он сохранён в старом localStorage, молча возвращаем дефолт
      return isKnownModel(m) ? m : DEFAULT_MODEL;
    },
    () => DEFAULT_MODEL
  );
  const mode = useSyncExternalStore(
    store.subscribe,
    () => store.getMode(),
    () => "fast" as AnalysisMode
  );
  const history = useSyncExternalStore(
    store.subscribe,
    () => store.getHistory(),
    () => EMPTY_HISTORY
  );

  const onFeedback = useCallback((id: string, feedback: Feedback) => {
    store.setFeedback(id, feedback);
    setPhase((p) => (p.kind === "done" ? { ...p, feedback } : p));
  }, []);

  const scrollToTop = () =>
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* ---------------------------------------------------------------- */
  /* Analysis pipeline                                                  */
  /* ---------------------------------------------------------------- */

  const runDemo = useCallback(() => {
    setError(null);
    scrollToTop();
    setPhase({ kind: "analyzing", image: DEMO_CHART, deep: false });
    window.setTimeout(() => {
      setPhase({
        kind: "done",
        analysis: DEMO_ANALYSIS,
        image: DEMO_CHART,
        elapsedMs: 2140,
        model: "demo",
        demo: true,
        historyId: null,
        feedback: null,
      });
    }, 2400);
  }, []);

  const runWithFile = useCallback(
    async (file: File) => {
      let prepared: PreparedImage;
      try {
        prepared = await prepareImage(file);
      } catch {
        setError("Не удалось прочитать изображение. Попробуй PNG или JPG.");
        return;
      }

      if (!apiKey) {
        setPhase({
          kind: "done",
          analysis: DEMO_ANALYSIS,
          image: prepared.dataUrl,
          elapsedMs: 0,
          model: "demo",
          demo: true,
          historyId: null,
          feedback: null,
        });
        setError(
          "Ключ Mistral не задан — показал демо-разбор этого скрина. Вставь ключ в настройках, и ИИ разберёт твой график по-настоящему."
        );
        setSettingsOpen(true);
        return;
      }

      setError(null);
      setRetry(null);
      scrollToTop();
      setPhase({ kind: "analyzing", image: prepared.dataUrl, deep: mode === "deep" });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        // обратная связь трейдера → самокалибровка ИИ: отправляем свой реальный винрейт
        const hist = store.getHistory();
        const rated = hist.filter((h) => h.feedback && h.analysis.direction !== "WAIT");
        const stats =
          rated.length >= 3
            ? { rated: rated.length, wins: rated.filter((h) => h.feedback === "win").length }
            : undefined;

        const result = await analyzeWithMistral({
          apiKey,
          model,
          imageDataUrl: prepared.dataUrl,
          mode,
          stats,
          signal: controller.signal,
          onRetry: setRetry,
        });
        const item: HistoryItem = {
          id: `${Date.now()}`,
          createdAt: Date.now(),
          thumb: prepared.thumb,
          model,
          elapsedMs: result.elapsedMs,
          analysis: result.analysis,
        };
        store.setHistory([item, ...store.getHistory()].slice(0, 12));
        setPhase({
          kind: "done",
          analysis: result.analysis,
          image: prepared.dataUrl,
          elapsedMs: result.elapsedMs,
          model,
          demo: false,
          historyId: item.id,
          feedback: null,
        });
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") {
          setPhase({ kind: "idle" });
          return;
        }
        setPhase({ kind: "idle" });
        setError(e instanceof Error ? e.message : "Неизвестная ошибка анализа");
      } finally {
        abortRef.current = null;
        setRetry(null);
      }
    },
    [apiKey, mode, model]
  );

  const onCancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const onHistoryOpen = useCallback(
    (h: HistoryItem) => {
      setPhase({
        kind: "done",
        analysis: h.analysis,
        image: h.thumb || DEMO_CHART,
        elapsedMs: h.elapsedMs,
        model: h.model,
        demo: false,
        historyId: h.id,
        feedback: h.feedback ?? null,
      });
      scrollToTop();
    },
    []
  );

  const clearHistory = useCallback(() => {
    store.setHistory([]);
  }, []);

  const newAnalysis = useCallback(() => {
    abortRef.current?.abort();
    setPhase({ kind: "idle" });
    setError(null);
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        onNew={newAnalysis}
        onHistory={() => historyRef.current?.scrollIntoView({ behavior: "smooth" })}
        hasHistory={history.length > 0}
        onSettings={() => setSettingsOpen(true)}
      />

      <div className="min-w-0 flex-1">
        <Header
          hasKey={apiKey.length > 10}
          model={model}
          onSettings={() => setSettingsOpen(true)}
          onHistory={() => historyRef.current?.scrollIntoView({ behavior: "smooth" })}
          hasHistory={history.length > 0}
        />

        <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          <div ref={topRef} className="scroll-mt-20" />

          {error && (
            <div className="flex animate-fade-up items-start justify-between gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3.5">
              <p className="text-[13px] leading-relaxed text-gold">{error}</p>
              <button
                onClick={() => setError(null)}
                className="shrink-0 text-[11px] text-gold/70 hover:text-gold"
              >
                скрыть
              </button>
            </div>
          )}

          {phase.kind === "idle" && (
            <div className="space-y-6">
              <section className="animate-fade-up space-y-3 pt-2 text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-[11px] text-mist">
                  <span className="size-1.5 animate-pulse rounded-full bg-long" />
                  Mistral AI · анализ прямо в браузере
                </span>
                <h1 className="text-balance text-2xl leading-tight font-black tracking-tight text-snow sm:text-4xl">
                  Кидай скрин графика — получи{" "}
                  <span className="text-accent">прогноз и план сделки</span>
                </h1>
                <p className="mx-auto max-w-2xl text-pretty text-sm leading-relaxed text-mist sm:text-[15px]">
                  ИИ читает свечи, паттерны, объёмы и уровни за секунды и отвечает по делу: куда
                  пойдёт график с какой вероятностью, где вход, стоп, тейки и на сколько минут
                  открыть сделку — под экспирации Pocket Option от 1 минуты до 1 часа.
                </p>
              </section>

              <UploadZone
                onFile={runWithFile}
                onDemo={runDemo}
                hasKey={apiKey.length > 10}
                onOpenSettings={() => setSettingsOpen(true)}
              />

              <FeatureChips />

              <div ref={historyRef} className="scroll-mt-24">
                <HistoryPanel items={history} onOpen={onHistoryOpen} onClear={clearHistory} />
              </div>
            </div>
          )}

          {phase.kind === "analyzing" && (
            <AnalyzingView
              image={phase.image}
              onCancel={onCancel}
              deep={phase.deep}
              retry={retry}
            />
          )}

          {phase.kind === "done" && (
            <AnalysisView
              analysis={phase.analysis}
              image={phase.image}
              elapsedMs={phase.elapsedMs}
              model={phase.model}
              demo={phase.demo}
              historyId={phase.historyId}
              feedback={phase.feedback}
              onFeedback={onFeedback}
              onNew={newAnalysis}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          <footer className="border-t border-line/40 pt-5 pb-2 text-center">
            <p className="text-[11px] leading-relaxed text-mist/60">
              ChartMind AI · работает на Mistral API · ключ хранится локально в браузере ·
              статический сайт — можно хостить на GitHub Pages
            </p>
          </footer>
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={store.setKey}
        model={model}
        setModel={store.setModel}
        mode={mode}
        setMode={store.setMode}
      />
    </div>
  );
}
