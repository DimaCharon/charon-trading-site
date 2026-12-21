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
    id: "mistral-large-latest",
    label: "Mistral Large",
    hint: "Максимальная точность разбора, для сложных графиков",
    badge: "Умный",
  },
  {
    id: "mistral-medium-latest",
    label: "Mistral Medium",
    hint: "Баланс скорости и качества — выбор по умолчанию",
    badge: "Баланс",
  },
  {
    id: "mistral-small-latest",
    label: "Mistral Small",
    hint: "Самый быстрый и дешёвый, для чистых графиков",
    badge: "Быстрый",
  },
  {
    id: "pixtral-large-latest",
    label: "Pixtral Large",
    hint: "Специализированная vision-модель Mistral для изображений",
    badge: "Vision",
  },
];

export const DEFAULT_MODEL = "mistral-medium-latest";
