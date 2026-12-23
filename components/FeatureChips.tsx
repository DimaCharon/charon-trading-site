"use client";

import { IconBolt, IconClock, IconGauge, IconLayers, IconShield, IconTarget } from "./icons";

export function FeatureChips() {
  const items = [
    { icon: IconBolt, title: "≈10–30 сек", sub: "анализ скрина" },
    { icon: IconGauge, title: "Вероятность", sub: "LONG / SHORT / WAIT + %" },
    { icon: IconTarget, title: "План сделки", sub: "вход · стоп · тейки · плечо" },
    { icon: IconClock, title: "Срок сделки", sub: "экспирация Pocket Option: 1 мин – 1 час" },
    { icon: IconLayers, title: "Уровни", sub: "поддержки и сопротивления" },
    { icon: IconShield, title: "Локально", sub: "ключ и история — у тебя" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map(({ icon: Icon, title, sub }) => (
        <div
          key={title}
          className="glow-card glow-card-hover flex items-center gap-3 rounded-2xl px-4 py-3"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent">
            <Icon className="size-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold text-snow">{title}</span>
            <span className="block truncate text-[11px] text-mist">{sub}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
