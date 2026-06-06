import type { ReactNode } from "react";

interface RankedBarRowProps {
  fillWidthPct: number;
  fillColor?: string;
  left: ReactNode;
  right: ReactNode;
}

export function RankedBarRow({
  fillWidthPct,
  fillColor = "rgb(156 163 175 / 0.2)",
  left,
  right,
}: RankedBarRowProps) {
  return (
    <div className="relative w-full overflow-hidden rounded px-2 py-1.5">
      {/* Background fill bar — behind row content */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 rounded"
        style={{
          width: `${fillWidthPct}%`,
          backgroundColor: fillColor,
        }}
        aria-hidden="true"
      />
      {/* Two-column row: label left, count right */}
      <div className="relative z-10 flex w-full items-center justify-between gap-3">
        <div className="min-w-0 flex-1 overflow-hidden">{left}</div>
        <div className="flex-shrink-0 pl-2 text-right text-xs font-semibold tabular-nums text-gray-900">
          {right}
        </div>
      </div>
    </div>
  );
}
