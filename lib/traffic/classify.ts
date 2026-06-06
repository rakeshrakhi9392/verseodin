import type { BotName } from "@/lib/types";
import { BOT_NAMES, BOT_UA_SUBSTRINGS } from "@/lib/types";

/**
 * Classify a visit's user-agent string to a canonical bot name.
 * Returns null when no BOT_UA_SUBSTRING matches — those visits are dropped.
 */
export function classifyBot(userAgent: string): BotName | null {
  for (const bot of BOT_NAMES) {
    for (const substring of BOT_UA_SUBSTRINGS[bot]) {
      if (userAgent.includes(substring)) {
        return bot;
      }
    }
  }
  return null;
}
