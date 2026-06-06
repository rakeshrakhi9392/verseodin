import type { BotName } from "@/lib/types";

// Single source-of-truth color map — used in chart, legend, tooltip, and avatars.
export const BOT_COLORS: Record<BotName, string> = {
  GPTBot: "#10b981",
  "ChatGPT-User": "#3b82f6",
  "OAI-SearchBot": "#8b5cf6",
  ClaudeBot: "#f97316",
  PerplexityBot: "#06b6d4",
  "Perplexity-User": "#0ea5e9",
  "Google-Extended": "#ef4444",
};

export const BOT_META: Record<
  BotName,
  { display: string; parent: string; initial: string }
> = {
  GPTBot: { display: "GPTBot", parent: "OpenAI", initial: "G" },
  "ChatGPT-User": { display: "ChatGPT-User", parent: "OpenAI", initial: "C" },
  "OAI-SearchBot": {
    display: "OAI-SearchBot",
    parent: "OpenAI",
    initial: "O",
  },
  ClaudeBot: { display: "ClaudeBot", parent: "Anthropic", initial: "C" },
  PerplexityBot: {
    display: "PerplexityBot",
    parent: "Perplexity",
    initial: "P",
  },
  "Perplexity-User": {
    display: "Perplexity-User",
    parent: "Perplexity",
    initial: "P",
  },
  "Google-Extended": {
    display: "Google-Extended",
    parent: "Google",
    initial: "G",
  },
};
