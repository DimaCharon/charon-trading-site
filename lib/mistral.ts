import { SIGNAL_MIN_PROBABILITY } from "./types";
import { buildPrompt, type TraderStats } from "./prompt";
import type { Analysis, AnalysisMode, Direction, HistoryItem } from "./types";

/* ------------------------------------------------------------------ */
/* Image compression (client-side, canvas)                              */
/* ------------------------------------------------------------------ */

export interface PreparedImage {
  dataUrl: string; // big, for the model (max 1540px, jpeg 0.85)
  thumb: string; // small, for history (max 360px, jpeg 0.6)
  width: number;
  height: number;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Не удалось прочитать изображение"));
    img.src = src;
  });
}

function drawToDataUrl(
  img: HTMLImageElement,
  maxDim: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas недоступен");
  ctx.drawImage(img, 0, 0, w, h);
  return { dataUrl: canvas.toDataURL("image/jpeg", quality), width: w, height: h };
}

export async function prepareImage(file: File | Blob): Promise<PreparedImage> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const big = drawToDataUrl(img, 1540, 0.85);
    const small = drawToDataUrl(img, 360, 0.6);
    return { dataUrl: big.dataUrl, thumb: small.dataUrl, width: big.width, height: big.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ------------------------------------------------------------------ */
/* Robust JSON extraction                                               */
/* ------------------------------------------------------------------ */

function stripFences(raw: string): string {
  let s = raw.trim();
  s = s.replace(/```json/gi, "```");
  const parts = s.split("```");
  if (parts.length >= 3) {
    // take the longest fenced block
    let best = "";
    for (let i = 1; i < parts.length; i += 2) if (parts[i].length > best.length) best = parts[i];
    s = best;
  }
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) throw new Error("ИИ вернул ответ без JSON");
  return s.slice(first, last + 1);
}

function tryParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    // common LLM quirks: trailing commas, smart quotes
    const fixed = s
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(fixed);
  }
}

export function parseAnalysis(raw: string): Analysis {
  const json = tryParse(stripFences(raw)) as Record<string, unknown>;

  const dirRaw = String(json.direction ?? "WAIT").toUpperCase();
  const direction: Direction =
    dirRaw === "LONG" || dirRaw === "BUY" || dirRaw === "ЛОНГ" || dirRaw === "BUY/LONG"
      ? "LONG"
      : dirRaw === "SHORT" || dirRaw === "SELL" || dirRaw === "ШОРТ"
        ? "SHORT"
        : "WAIT";

  let probability = Number(json.probability);
  if (!Number.isFinite(probability)) probability = 50;
  probability = Math.min(99, Math.max(1, Math.round(probability)));

  const duration = String(json.duration ?? "").trim();
  const validTime = /^(?:(?:1|2|3|5|10|15|30) мин|1 час)$/.test(duration);
  const readable = [json.asset,json.timeframe,json.entry,json.current_price].every(v =>
    (typeof v === "string" || typeof v === "number") && !!String(v).trim() &&
    !/^(?:—|-|нет|unknown|n\/a|не вид|не определ|неизвест)/i.test(String(v).trim()));
  const wait = direction === "WAIT" || !readable || !validTime || probability < SIGNAL_MIN_PROBABILITY;
  const tpsRaw = Array.isArray(json.take_profits) ? json.take_profits : [];
  const take_profits = tpsRaw
    .map((tp: unknown) => {
      const o = (tp ?? {}) as Record<string, unknown>;
      return { level: String(o.level ?? "—"), prob: String(o.prob ?? "") };
    })
    .filter((tp) => tp.level !== "—")
    .slice(0, 4);

  const indsRaw = Array.isArray(json.indicators) ? json.indicators : [];
  const indicators = indsRaw
    .map((i: unknown) => {
      const o = (i ?? {}) as Record<string, unknown>;
      if (typeof i === "string") return { name: i, reading: "" };
      return { name: String(o.name ?? ""), reading: String(o.reading ?? o.value ?? "") };
    })
    .filter((i) => i.name)
    .slice(0, 6);

  const asStrings = (v: unknown): string[] =>
    Array.isArray(v)
      ? v.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).filter(Boolean).slice(0, 6)
      : [];

  return {
    asset: String(json.asset ?? "не определён"),
    timeframe: String(json.timeframe ?? "не видно"),
    current_price: String(json.current_price ?? "не видно"),
    direction: wait ? "WAIT" : direction,
    probability,
    confidence: String(json.confidence ?? "средняя"),
    trend: String(json.trend ?? "не определён"),
    volatility: String(json.volatility ?? "—"),
    entry: String(json.entry ?? "—"),
    entry_type: String(json.entry_type ?? "—"),
    stop_loss: String(json.stop_loss ?? "—"),
    take_profits,
    risk_reward: String(json.risk_reward ?? "—"),
    leverage: String(json.leverage ?? "—"),
    duration: String(json.duration ?? "—"),
    duration_note: String(json.duration_note ?? ""),
    patterns: asStrings(json.patterns),
    indicators,
    supports: asStrings(json.supports),
    resistances: asStrings(json.resistances),
    reasoning: String(json.reasoning ?? ""),
    warnings: asStrings(json.warnings),
    ...(wait ? {
      entry:"—",entry_type:"ожидание",duration:"—",take_profits:[],stop_loss:"—",risk_reward:"—",leverage:"—",
      duration_note: direction === "WAIT" ? "Дождитесь следующей закрытой свечи и обновите снимок." :
        !readable ? "Проверьте видимость актива, цены, точки входа и таймфрейма." :
        !validTime ? "Срок не распознан." : "Оценка ниже порога.",
    } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Mistral API (browser → api.mistral.ai directly, CORS is allowed)     */
/* ------------------------------------------------------------------ */

const API_URL = "https://api.mistral.ai/v1/chat/completions";

/* ------------------------------------------------------------------ */
/* Auto-retry on 429 / 5xx (free key: 2 requests/min per model)         */
/* ------------------------------------------------------------------ */

// Замерено живыми запросами: на бесплатном ключе Mistral — 2 запроса/мин на модель,
// окно лимита сбрасывается ~60 сек. Последний автоповтор на t+68с гарантированно
// перезакрывает минутное окно.
const RETRY_DELAYS_MS = [8000, 20000, 40000];

export interface RetryInfo {
  attempt: number; // номер только что неудавшейся попытки (с 1)
  total: number; // всего попыток
  waitMs: number; // сколько ждём до повтора
  reason: string; // короткая причина по-русски
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

// «мягкий» лимит (превышен RPS/TPM) → имеет смысл подождать и повторить;
// «жёсткий» (месячная квота исчерпана) → повтор бессмыслен
function isHardQuota(body: string): boolean {
  const b = body.toLowerCase();
  return b.includes("monthly") || b.includes("recharge");
}

export interface AnalyzeResult {
  analysis: Analysis;
  elapsedMs: number;
  model: string;
}

export class MistralApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function humanizeError(status: number, body: string): string {
  const b = body.toLowerCase();
  switch (status) {
    case 400:
      if (b.includes("invalid model"))
        return "Такой модели больше нет в API Mistral (она устарела и удалена). Выбери Mistral Medium или Small в настройках.";
      return `Некорректный запрос (400): ${body.slice(0, 160)}`;
    case 401:
      return "Неверный API-ключ. Проверь ключ в настройках (console.mistral.ai → API Keys).";
    case 402:
      return "На ключе закончился баланс. Пополни на console.mistral.ai → Billing.";
    case 403:
      if (b.includes("tier") || b.includes("subscription"))
        return "Модель недоступна на твоём тарифе Mistral (403). Mistral Large — только для платного тарифа. Выбери Mistral Medium или Small в настройках.";
      return `Доступ запрещён (${status}). Возможно, закончился баланс или ключ без доступа к модели.`;
    case 404:
      return `Модель не найдена (404). Выбери другую модель в настройках. ${body.slice(0, 160)}`;
    case 422:
      return `Сервер не принял запрос (422). Попробуй другой скриншот или модель. ${body.slice(0, 160)}`;
    case 429: {
      if (b.includes("monthly") || b.includes("recharge")) {
        return (
          "Mistral: исчерпан месячный лимит токенов на бесплатном тарифе. " +
          "Пополни баланс на console.mistral.ai → Billing, дождись обновления лимита " +
          "или используй Mistral Small (тратит меньше токенов)."
        );
      }
      if (b.includes("tokens per minute")) {
        return (
          "Mistral: превышен лимит токенов в минуту (429). Подожди минуту — запросы повторяются " +
          "автоматически, но лимит может сброситься не сразу. Глубокий режим тратит больше токенов."
        );
      }
      return (
        "Mistral по-прежнему отвечает «429» даже после автоповторов. На бесплатном ключе лимит — " +
        "2 запроса в минуту на модель (замерено). Возможно, минута ещё не прошла или на ключе " +
        "исчерпана квота. Подожди 1–2 минуты и попробуй снова, либо проверь " +
        "console.mistral.ai → Billing."
      );
    }
    default:
      return `Ошибка API (${status}): ${body.slice(0, 200) || "нет ответа"}`;
  }
}

export async function analyzeWithMistral(opts: {
  apiKey: string;
  model: string;
  imageDataUrl: string;
  mode: AnalysisMode;
  stats?: TraderStats;
  signal?: AbortSignal;
  onRetry?: (info: RetryInfo) => void;
}): Promise<AnalyzeResult> {
  const { apiKey, model, imageDataUrl, mode, stats, signal, onRetry } = opts;
  const started = performance.now();
  const total = RETRY_DELAYS_MS.length + 1;

  const requestBody = JSON.stringify({
    model,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: buildPrompt(mode, stats) },
          { type: "image_url", image_url: imageDataUrl },
        ],
      },
    ],
    max_tokens: mode === "deep" ? 4096 : 2600,
    temperature: 0.2,
    top_p: 0.9,
  });

  for (let attempt = 1; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal,
        body: requestBody,
      });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") throw e;
      // сеть моргнула — тоже пробуем повторить
      if (attempt < total) {
        const waitMs = RETRY_DELAYS_MS[attempt - 1];
        onRetry?.({ attempt, total, waitMs, reason: "нет связи с сервером Mistral" });
        await sleep(waitMs, signal);
        continue;
      }
      throw new MistralApiError(
        "Нет связи с api.mistral.ai. Проверь интернет или VPN/блокировки провайдера.",
        0
      );
    }

    if (res.ok) {
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content ?? "";
      if (!content) throw new MistralApiError("Пустой ответ от модели. Попробуй ещё раз.", -1);
      return {
        analysis: parseAnalysis(content),
        elapsedMs: Math.round(performance.now() - started),
        model,
      };
    }

    const body = await res.text().catch(() => "");

    // Retry-After от Mistral имеет приоритет над нашими паузами
    const ra = Number(res.headers.get("retry-after"));
    const retryAfterMs =
      Number.isFinite(ra) && ra > 0 ? Math.min(Math.round(ra * 1000), 60000) : undefined;

    const retriable =
      (res.status === 429 && !isHardQuota(body)) ||
      res.status === 408 ||
      res.status >= 500;

    if (retriable && attempt < total) {
      const waitMs = retryAfterMs ?? RETRY_DELAYS_MS[attempt - 1];
      const reason =
        res.status === 429
          ? "Mistral ответил «слишком много запросов» (429)"
          : `сервер Mistral временно недоступен (${res.status})`;
      onRetry?.({ attempt, total, waitMs, reason });
      await sleep(waitMs, signal);
      continue;
    }

    throw new MistralApiError(humanizeError(res.status, body), res.status);
  }
}

/* ------------------------------------------------------------------ */
/* localStorage helpers                                                 */
/* ------------------------------------------------------------------ */

const LS = {
  key: "chartmind.apiKey",
  model: "chartmind.model",
  mode: "chartmind.mode",
  history: "chartmind.history",
};

/* Разовая миграция (декабрь 2026): ранее по умолчанию стояли mistral-medium/small и
   pixtral-large — на бесплатном ключе у них лимит 0 запросов/мин (вечный 429).
   Переводим сохранённую модель на работающий Ministral 14B. Флаг защищает выбор,
   сделанный вручную после миграции. */
try {
  if (!localStorage.getItem("chartmind.mig2")) {
    const OLD_MODELS = [
      "pixtral-large-latest",
      "mistral-small-latest",
      "mistral-medium-latest",
      "mistral-large-latest",
    ];
    const saved = localStorage.getItem(LS.model) ?? "";
    if (OLD_MODELS.includes(saved)) localStorage.setItem(LS.model, "ministral-14b-latest");
    localStorage.setItem("chartmind.mig2", "1");
  }
} catch {
  /* SSR / приватный режим — миграция повторится на клиенте */
}

function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
}

/* React-friendly external store around localStorage (useSyncExternalStore) */
const listeners = new Set<() => void>();

let historyCache: HistoryItem[] | null = null;

export const store = {
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  emit() {
    listeners.forEach((l) => l());
  },
  getKey: () => safeGet(LS.key) ?? "",
  setKey(v: string) {
    safeSet(LS.key, v);
    store.emit();
  },
  getModel: () => safeGet(LS.model) ?? "",
  setModel(v: string) {
    safeSet(LS.model, v);
    store.emit();
  },
  getMode: () => (safeGet(LS.mode) === "deep" ? "deep" : "fast") as AnalysisMode,
  setMode(v: AnalysisMode) {
    safeSet(LS.mode, v);
    store.emit();
  },
  getHistory(): HistoryItem[] {
    if (historyCache === null) {
      try {
        const raw = safeGet(LS.history);
        const arr = raw ? (JSON.parse(raw) as HistoryItem[]) : [];
        historyCache = Array.isArray(arr) ? arr.slice(0, 12) : [];
      } catch {
        historyCache = [];
      }
    }
    return historyCache;
  },
  setHistory(items: HistoryItem[]) {
    historyCache = items.slice(0, 12);
    try {
      localStorage.setItem(LS.history, JSON.stringify(historyCache));
    } catch {
      // storage full → drop thumbs and keep fewer
      try {
        const slim = historyCache.slice(0, 6).map((i) => ({ ...i, thumb: "" }));
        localStorage.setItem(LS.history, JSON.stringify(slim));
      } catch {
        /* ignore */
      }
    }
    store.emit();
  },
  /** Отметка трейдера «сигнал зашёл / не зашёл» для статистики винрейта. */
  setFeedback(id: string, feedback: "win" | "loss") {
    store.setHistory(
      store.getHistory().map((h) =>
        h.id === id ? { ...h, feedback, feedbackAt: Date.now() } : h
      )
    );
  },
};
