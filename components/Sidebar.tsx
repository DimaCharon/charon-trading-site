"use client";

import { IconGithub, IconHistory, IconLogo, IconSettings, IconUpload } from "./icons";

function SideBtn({
  onClick,
  label,
  dot,
  children,
}: {
  onClick: () => void;
  label: string;
  dot?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="group relative grid size-11 place-items-center rounded-2xl border border-transparent text-mist transition-all hover:border-line-bright hover:bg-ink-700 hover:text-snow"
    >
      {children}
      {dot && (
        <span className="absolute top-2 right-2 size-1.5 rounded-full bg-accent shadow-[0_0_8px_2px_rgba(61,107,255,0.8)]" />
      )}
    </button>
  );
}

export function Sidebar({
  onNew,
  onHistory,
  hasHistory,
  onSettings,
}: {
  onNew: () => void;
  onHistory: () => void;
  hasHistory: boolean;
  onSettings: () => void;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[68px] shrink-0 flex-col items-center justify-between border-r border-line/60 bg-ink-950/70 py-4 backdrop-blur-md md:flex">
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={onNew}
          className="accent-glow grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft text-white transition-transform hover:scale-105"
          title="ChartMind — новый анализ"
          aria-label="ChartMind — новый анализ"
        >
          <IconLogo className="size-6" />
        </button>
        <span className="h-px w-8 bg-line" />
        <SideBtn onClick={onNew} label="Новый анализ">
          <IconUpload className="size-5" />
        </SideBtn>
        <SideBtn onClick={onHistory} label="История" dot={hasHistory}>
          <IconHistory className="size-5" />
        </SideBtn>
      </div>
      <div className="flex flex-col items-center gap-2">
        <SideBtn onClick={onSettings} label="Настройки">
          <IconSettings className="size-5" />
        </SideBtn>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          title="Репозиторий на GitHub"
          aria-label="Репозиторий на GitHub"
          className="grid size-11 place-items-center rounded-2xl border border-transparent text-mist transition-all hover:border-line-bright hover:bg-ink-700 hover:text-snow"
        >
          <IconGithub className="size-5" />
        </a>
      </div>
    </aside>
  );
}
