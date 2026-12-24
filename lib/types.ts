export type Direction = "LONG" | "SHORT" | "WAIT";

/** Отметка трейдера: зашёл сигнал или нет. */
export type Feedback = "win" | "loss";

/** Минимальная вероятность, ниже которой сигнал считается слабым и не годится для входа. */
export const SIGNAL_MIN_PROBABILITY = 66;

export interface TakeProfit {
  level: string;
  prob: string;
}

export interface IndicatorReading {
  name: string;
  reading: string;
}

export interface Analysis {
  asset: string;
  timeframe: string;
  current_price: string;
  direction: Direction;
  probability: number;
  confidence: string;
  trend: string;
  volatility: string;
  entry: string;
  entry_type: string;
  stop_loss: string;
  take_profits: TakeProfit[];
  indicators: IndicatorReading[];
  patterns: string[];
  supports: string[];
  resistances: string[];
  reasoning: string;
  warnings: string[];
  risk_reward: string;
  leverage: string;
  duration: string;
  duration_note: string;
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  thumb: string;
  model: string;
  elapsedMs: number;
  analysis: Analysis;
  feedback?: Feedback;
  feedbackAt?: number;
}

export type AnalysisMode = "fast" | "deep";

export interface MistralModelOption {
  id: string;
  label: string;
  hint: string;
  badge: string;
}

export const MISTRAL_MODELS: MistralModelOption[] = [
  {
    id: "ministral-14b-latest",
    label: "Ministral 14B",
    hint: "Работает на бесплатном ключе Mistral (2 запроса/мин), читает графики — по умолчанию",
    badge: "Бесплатно",
  },
  {
    id: "ministral-8b-latest",
    label: "Ministral 8B",
    hint: "Быстрее и экономнее, тоже работает на бесплатном ключе (2 запроса/мин)",
    badge: "Быстрый",
  },
  {
    id: "mistral-medium-latest",
    label: "Mistral Medium",
    hint: "Максимальное качество, но нужна квота или платный тариф — на бесплатном ключе будет 429",
    badge: "Нужна квота",
  },
];

export const DEFAULT_MODEL = "ministral-14b-latest";

/** Проверяет, что модель существует в текущем списке (pixtral-large удалён из API). */
export function isKnownModel(id: string): boolean {
  return MISTRAL_MODELS.some((m) => m.id === id);
}
