"use client";

import type { Direction } from "@/lib/types";

export function Gauge({
  probability,
  direction,
  size = 190,
}: {
  probability: number;
  direction: Direction;
  size?: number;
}) {
  const pct = Math.min(100, Math.max(0, probability));
  const r = 74;
  const cx = 95;
  const cy = 92;
  const angle = Math.PI * (1 - pct / 100); // 180° → 0°
  const nx = cx + r * 0.82 * Math.cos(angle);
  const ny = cy - r * 0.82 * Math.sin(angle);
  const arcLen = (pct / 100) * Math.PI * r;
  const color = direction === "LONG" ? "#14e0a0" : direction === "SHORT" ? "#f4577a" : "#ffce4d";

  return (
    <div className="relative shrink-0" style={{ width: size }}>
      <svg viewBox="0 0 190 112" width={size} className="overflow-visible">
        <defs>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f4577a" />
            <stop offset="46%" stopColor="#ffce4d" />
            <stop offset="100%" stopColor="#14e0a0" />
          </linearGradient>
        </defs>
        {/* track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#1c2751"
          strokeWidth="13"
          strokeLinecap="round"
        />
        {/* value arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${arcLen} 999`}
          style={{ transition: "stroke-dasharray 0.9s cubic-bezier(0.2,0.7,0.3,1)" }}
        />
        {/* ticks */}
        {[0, 25, 50, 75, 100].map((t) => {
          const a = Math.PI * (1 - t / 100);
          const x1 = cx + (r - 11) * Math.cos(a);
          const y1 = cy - (r - 11) * Math.sin(a);
          const x2 = cx + (r - 4) * Math.cos(a);
          const y2 = cy - (r - 4) * Math.sin(a);
          return (
            <line
              key={t}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#3a4a8a"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
        {/* needle */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={color}
          strokeWidth="3.4"
          strokeLinecap="round"
          style={{
            transition: "all 0.9s cubic-bezier(0.2,0.7,0.3,1)",
            filter: `drop-shadow(0 0 6px ${color}88)`,
          }}
        />
        <circle cx={cx} cy={cy} r="6" fill="#0e1530" stroke={color} strokeWidth="3" />
        {/* labels */}
        <text x={cx - r} y={cy + 16} fill="#6d7db0" fontSize="9" textAnchor="middle">
          0%
        </text>
        <text x={cx + r} y={cy + 16} fill="#6d7db0" fontSize="9" textAnchor="middle">
          100%
        </text>
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <div
          className="text-[30px] leading-none font-bold tabular-nums"
          style={{ color, textShadow: `0 0 24px ${color}55` }}
        >
          {pct}%
        </div>
        <div className="mt-1 text-[11px] tracking-wide text-mist">вероятность</div>
      </div>
    </div>
  );
}
