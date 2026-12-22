"use client";

import { IconHistory, IconKey, IconLogo, IconSettings } from "./icons";

export function Header({
  hasKey,
  model,
  onSettings,
  onHistory,
  hasHistory,
}: {
  hasKey: boolean;
  model: string;
  onSettings: () => void;
  onHistory: () => void;
  hasHistory: boolean;
}) {
  const modelLabel =
    model
      .replace("-latest", "")
      .replace("pixtral-", "")
      .replace("ministral-", "Ministral ")
      .replace("mistral-", "") || "—";

  return (
    <header className="sticky top-0 z-40 border-b border-line/50 bg-ink-950/70 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="accent-glow grid size-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-soft text-white">
            <IconLogo className="size-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] leading-none font-black tracking-tight text-snow">
                ChartMind
              </span>
              <span className="rounded-md border border-accent/40 bg-accent/10 px-1.5 py-px text-[9px] font-bold tracking-wider text-accent uppercase">
                AI
              </span>
            </div>
            <div className="mt-0.5 hidden text-[11px] text-mist sm:block">
              ИИ-ассистент трейдера · Mistral AI
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-mist md:inline-flex">
            <span
              className={`size-2 rounded-full ${hasKey ? "bg-long shadow-[0_0_8px_2px_rgba(20,224,160,0.6)]" : "bg-short shadow-[0_0_8px_2px_rgba(244,87,122,0.5)]"}`}
            />
            {hasKey ? `ключ активен · ${modelLabel}` : "нет ключа — демо доступно"}
          </span>

          <button
            onClick={onHistory}
            className="relative grid size-9 place-items-center rounded-xl border border-line text-mist transition hover:border-accent/60 hover:text-snow md:hidden"
            aria-label="История"
          >
            <IconHistory className="size-4.5" />
            {hasHistory && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent" />}
          </button>

          {!hasKey && (
            <button
              onClick={onSettings}
              className="hidden items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-[12px] font-semibold text-white transition hover:bg-[#5580ff] sm:inline-flex"
            >
              <IconKey className="size-3.5" />
              Вставить ключ
            </button>
          )}
          <button
            onClick={onSettings}
            className="grid size-9 place-items-center rounded-xl border border-line text-mist transition hover:border-accent/60 hover:text-snow"
            aria-label="Настройки"
          >
            <IconSettings className="size-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
