import type { BotName } from "@/lib/types";
import { BOT_COLORS, BOT_META } from "@/lib/traffic/constants";

interface LegendStripProps {
  botsOrdered: BotName[];
  disabledBots: Set<BotName>;
  onToggle: (bot: BotName) => void;
}

export function LegendStrip({
  botsOrdered,
  disabledBots,
  onToggle,
}: LegendStripProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Bot legend — click to toggle"
    >
      {botsOrdered.map((bot) => {
        const disabled = disabledBots.has(bot);
        const color = BOT_COLORS[bot];
        const { display } = BOT_META[bot];
        return (
          <button
            key={bot}
            type="button"
            onClick={() => onToggle(bot)}
            aria-pressed={!disabled}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition-all ${
              disabled
                ? "border-dashed border-gray-200 bg-gray-50/80 text-gray-400"
                : "border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50 hover:shadow"
            }`}
          >
            <span
              className={`inline-block h-3 w-3 flex-shrink-0 rounded-full ring-1 ring-black/5 ${
                disabled ? "opacity-40 grayscale" : ""
              }`}
              style={{ backgroundColor: disabled ? "#d1d5db" : color }}
              aria-hidden="true"
            />
            {display}
          </button>
        );
      })}
    </div>
  );
}
