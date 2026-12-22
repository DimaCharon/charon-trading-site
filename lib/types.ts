export type Direction = "LONG" | "SHORT" | "WAIT";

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
    id: "mistral-medium-latest",
    label: "Mistral Medium",
    hint: "Читает скриншоты графиков, лучший баланс качества и скорости — по умолчанию",
    badge: "Баланс",
  },
  {
    id: "mistral-small-latest",
    label: "Mistral Small",
    hint: "Тоже понимает изображения, самый быстрый и экономный по токенам",
    badge: "Быстрый",
  },
  {
    id: "mistral-large-latest",
    label: "Mistral Large",
    hint: "Нужен платный тариф Mistral — на бесплатном ключе вернёт ошибку 403",
    badge: "Платный",
  },
];

export const DEFAULT_MODEL = "mistral-medium-latest";

/** Проверяет, что модель существует в текущем списке (pixtral-large удалён из API). */
export function isKnownModel(id: string): boolean {
  return MISTRAL_MODELS.some((m) => m.id === id);
}
