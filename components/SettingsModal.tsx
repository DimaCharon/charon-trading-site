"use client";

import { useEffect, useState } from "react";
import { MISTRAL_MODELS, type AnalysisMode } from "@/lib/types";
import { IconEye, IconEyeOff, IconKey, IconShield, IconX } from "./icons";

export interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  setApiKey: (v: string) => void;
  model: string;
  setModel: (v: string) => void;
  mode: AnalysisMode;
  setMode: (v: AnalysisMode) => void;
}

export function SettingsModal(props: SettingsModalProps) {
  if (!props.open) return null;
  // mounted fresh each time the modal opens → draft state needs no sync effect
  return <SettingsModalInner {...props} />;
}

function SettingsModalInner({
  onClose,
  apiKey,
  setApiKey,
  model,
  setModel,
  mode,
  setMode,
}: SettingsModalProps) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [localModel, setLocalModel] = useState(model);
  const [localMode, setLocalMode] = useState<AnalysisMode>(mode);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const save = () => {
    setApiKey(localKey.trim());
    setModel(localModel);
    setMode(localMode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glow-card max-h-[92vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-snow">
            <IconKey className="size-5 text-accent" />
            Настройки аналитика
          </h2>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-xl border border-line text-mist transition hover:border-accent/60 hover:text-snow"
            aria-label="Закрыть"
          >
            <IconX className="size-4" />
          </button>
        </div>

        {/* API key */}
        <label className="block text-[13px] font-semibold text-snow">API-ключ Mistral</label>
        <p className="mt-1 text-[12px] text-mist">
          Бесплатный ключ из{" "}
          <a
            href="https://console.mistral.ai/api-keys"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            console.mistral.ai → API Keys
          </a>
          . Ключ хранится только в твоём браузере (localStorage) и уходит напрямую в Mistral.
        </p>
        <div className="mt-2.5 flex gap-2">
          <div className="relative flex-1">
            <input
              type={show ? "text" : "password"}
              value={localKey}
              onChange={(e) => setLocalKey(e.target.value)}
              placeholder="например: 7Fj3…вставь свой ключ"
              spellCheck={false}
              autoComplete="off"
              className="w-full rounded-xl border border-line bg-ink-900/80 px-3.5 py-2.5 pr-10 font-mono text-[13px] text-snow placeholder:text-mist/50 focus:border-accent/70 focus:outline-none"
            />
            <button
              onClick={() => setShow((v) => !v)}
              className="absolute top-1/2 right-2 -translate-y-1/2 text-mist transition hover:text-snow"
              aria-label="Показать ключ"
            >
              {show ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
            </button>
          </div>
        </div>

        {/* Model */}
        <label className="mt-6 block text-[13px] font-semibold text-snow">Модель</label>
        <p className="mt-1 text-[11.5px] leading-relaxed text-mist">
          На бесплатном ключе Mistral работают модели Ministral — лимит 2 запроса/мин на
          каждую (замерено). Mistral Medium требует квоту или платный тариф. Если API
          ответил «429» — сайт сам подождёт до минуты и повторит запрос.
        </p>
        <div className="mt-2 grid gap-2">
          {MISTRAL_MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => setLocalModel(m.id)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                localModel === m.id
                  ? "border-accent/70 bg-accent/10"
                  : "border-line/70 hover:border-accent/40"
              }`}
            >
              <span>
                <span className="flex items-center gap-2 text-[13px] font-semibold text-snow">
                  {m.label}
                  <span className="rounded-full border border-accent/40 px-1.5 py-px text-[9px] font-bold text-accent uppercase">
                    {m.badge}
                  </span>
                </span>
                <span className="mt-0.5 block text-[11px] text-mist">{m.hint}</span>
              </span>
              <span
                className={`size-4 shrink-0 rounded-full border-2 ${
                  localModel === m.id ? "border-accent bg-accent" : "border-line"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Mode */}
        <label className="mt-6 block text-[13px] font-semibold text-snow">Режим анализа</label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              { id: "fast", t: "Быстрый", d: "≈10–20 сек, стандартный разбор" },
              { id: "deep", t: "Глубокий", d: "дольше, но 15+ наблюдений и детальный разбор" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => setLocalMode(m.id)}
              className={`rounded-xl border px-3 py-3 text-left transition ${
                localMode === m.id
                  ? "border-accent/70 bg-accent/10"
                  : "border-line/70 hover:border-accent/40"
              }`}
            >
              <span className="text-[13px] font-semibold text-snow">{m.t}</span>
              <span className="mt-0.5 block text-[11px] text-mist">{m.d}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-line/60 bg-ink-900/50 p-3.5">
          <IconShield className="mt-0.5 size-4 shrink-0 text-long" />
          <p className="text-[11.5px] leading-relaxed text-mist">
            Ключ никуда не отправляется, кроме официального API{" "}
            <span className="font-mono text-[10.5px]">api.mistral.ai</span>. Сайт полностью
            статический — работает даже с GitHub Pages без сервера.
          </p>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            onClick={save}
            className="accent-glow flex-1 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580ff] active:scale-95"
          >
            Сохранить
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-line px-5 py-2.5 text-sm text-mist transition hover:text-snow"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}
