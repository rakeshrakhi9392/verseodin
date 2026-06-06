import { BOT_NAMES } from "@/lib/types";
import type { BotName } from "@/lib/types";
import { TopPages } from "./TopPages";
import { TopCrawlers } from "./TopCrawlers";

const DAYS_IN_RANGE = 90;

const EMPTY_BOT_TOTALS = Object.fromEntries(
  BOT_NAMES.map((b) => [b, 0]),
) as Record<BotName, number>;

export function TrafficEmpty() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          AI Traffic
        </h1>
        <p className="mt-0.5 text-sm text-gray-500">
          0 visits from 0 bots across 0 pages, last {DAYS_IN_RANGE} days
        </p>
      </div>

      {/* Chart area — empty message */}
      <section className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div
          className="flex min-h-[380px] items-center justify-center px-4"
          style={{ height: "45vh", minHeight: 380, maxHeight: 600 }}
        >
          <div className="text-center">
            <p className="text-base font-medium text-gray-800">
              No AI traffic yet.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Once AI crawlers visit your site, you&apos;ll see them here.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopPages pageTotals={[]} empty />
        <TopCrawlers
          botTotals={EMPTY_BOT_TOTALS}
          botsOrdered={[]}
          empty
        />
      </div>
    </div>
  );
}
