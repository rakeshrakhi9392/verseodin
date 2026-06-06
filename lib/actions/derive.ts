import type {
  MonitoringEvent,
  Action,
  ActionType,
  Severity,
  RedditCompetitorMentionEvent,
  CitationMissedEvent,
  ArticlePublishedWithCompetitorsEvent,
  CompetitorCitedInsteadEvent,
} from "@/lib/types";

// ─── helpers ─────────────────────────────────────────────────────────

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const group = map.get(k);
    if (group) {
      group.push(item);
    } else {
      map.set(k, [item]);
    }
  }
  return map;
}

/** djb2 hash — no external dep, deterministic across runs */
function stableId(sourceIds: string[]): string {
  const key = [...sourceIds].sort().join(",");
  let h = 5381;
  for (let i = 0; i < key.length; i++) {
    h = ((h << 5) + h) ^ key.charCodeAt(i);
  }
  return "act_" + (h >>> 0).toString(36);
}

const SEVERITY_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

function bySeverityThenDate(a: Action, b: Action): number {
  const sev = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
  if (sev !== 0) return sev;
  if (b.created_at !== a.created_at)
    return b.created_at < a.created_at ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function severityFromScore(score: number): Severity {
  if (score >= 200) return "high";
  if (score >= 50) return "medium";
  return "low";
}

// ─── handler contract ─────────────────────────────────────────────────

interface EventTypeHandler {
  eventType: string;
  // Typed as MonitoringEvent[] here; each handler narrows internally
  process: (events: MonitoringEvent[]) => Action[];
}

// ─── handler 1: reddit_competitor_mention → reddit ────────────────────
//
// Aggregate by thread_url (threads repeat across events in the seed).
// Score = max(upvotes) + max(comment_count) for that thread.
// Severity: score ≥ 200 → high, ≥ 50 → medium, else low.
// Cap at top 8 by score.

const redditHandler: EventTypeHandler = {
  eventType: "reddit_competitor_mention",
  process(events) {
    const typed = events as RedditCompetitorMentionEvent[];
    const byUrl = groupBy(typed, (e) => e.thread_url);
    const actions: Action[] = [];

    for (const [, group] of byUrl) {
      const maxUpvotes = Math.max(...group.map((e) => e.upvotes));
      const maxComments = Math.max(...group.map((e) => e.comment_count));
      const score = maxUpvotes + maxComments;
      const representative = group.reduce((best, e) =>
        e.upvotes + e.comment_count > best.upvotes + best.comment_count
          ? e
          : best,
      );

      const competitors = [
        ...new Set(group.flatMap((e) => e.competitors_mentioned)),
      ].join(", ");

      actions.push({
        id: stableId(group.map((e) => e.id)),
        type: "reddit" as ActionType,
        severity: severityFromScore(score),
        title: `Engage with "${representative.thread_title}"`,
        description: `A thread in ${representative.subreddit} is discussing ${competitors} and gaining traction (${maxUpvotes.toLocaleString()} upvotes, ${maxComments} comments). Joining the conversation with useful context can improve brand visibility in AI-scraped discussion data.`,
        created_at: representative.created_at,
        source_url: representative.thread_url,
        source_event_ids: group.map((e) => e.id),
        status: "active",
      });
    }

    return actions
      .sort(
        (a, b) =>
          SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
          b.created_at.localeCompare(a.created_at),
      )
      .slice(0, 8);
  },
};

// ─── handler 2: citation_missed → content ─────────────────────────────
//
// Aggregate by normalized prompt (trim + lowercase) so case/whitespace
// variants cluster together. Display text comes from the first event's
// original prompt string, not the normalized key.
// Severity: cluster.length ≥ 5 → high, ≥ 3 → medium, else low.
// All clusters are kept — frequency IS the signal. Global cap in deriveActions handles budget.

const citationMissedHandler: EventTypeHandler = {
  eventType: "citation_missed",
  process(events) {
    const typed = events as CitationMissedEvent[];
    const byPrompt = groupBy(typed, (e) => e.prompt.trim().toLowerCase());
    const actions: Action[] = [];

    for (const [, group] of byPrompt) {
      // Use the first event's original prompt as the human-readable display text
      const prompt = group[0].prompt;
      const size = group.length;
      const severity: Severity =
        size >= 5 ? "high" : size >= 3 ? "medium" : "low";

      const engines = [...new Set(group.map((e) => e.engine))].join(", ");
      const allCompetitors = [
        ...new Set(group.flatMap((e) => e.competitor_brands)),
      ];
      const competitorList = allCompetitors.slice(0, 3).join(", ");

      // Most recent event drives the created_at
      const latestEvent = group.reduce((latest, e) =>
        e.created_at > latest.created_at ? e : latest,
      );

      actions.push({
        id: stableId(group.map((e) => e.id)),
        type: "content" as ActionType,
        severity,
        title: `Close the content gap: "${prompt}"`,
        description: `Your brand was missing from ${size} AI answer${size !== 1 ? "s" : ""} for this prompt across ${engines}. Competitors cited include ${competitorList}. Publishing a targeted piece that directly addresses this query improves your chance of being cited.`,
        created_at: latestEvent.created_at,
        source_event_ids: group.map((e) => e.id),
        status: "active",
      });
    }

    return actions;
  },
};

// ─── handler 3: article_published_with_competitors → outreach ─────────
//
// Aggregate by article_url. For each URL take the event with the highest
// estimated_monthly_traffic. Sort groups by traffic DESC before building
// Action objects so the top-5 slice is a true traffic ranking, not a
// severity-tier ranking.
// Severity: traffic ≥ 50,000 → high, ≥ 8,000 → medium, else low.
// Cap at top 5 by traffic.

const articlePublishedHandler: EventTypeHandler = {
  eventType: "article_published_with_competitors",
  process(events) {
    const typed = events as ArticlePublishedWithCompetitorsEvent[];
    const byUrl = groupBy(typed, (e) => e.article_url);

    const rankedGroups = [...byUrl.values()]
      .map((group) => ({
        group,
        best: group.reduce((top, e) =>
          e.estimated_monthly_traffic > top.estimated_monthly_traffic ? e : top,
        ),
      }))
      .sort((a, b) => b.best.estimated_monthly_traffic - a.best.estimated_monthly_traffic)
      .slice(0, 5);

    return rankedGroups.map(({ group, best }) => {
      const traffic = best.estimated_monthly_traffic;
      const severity: Severity =
        traffic >= 50_000 ? "high" : traffic >= 8_000 ? "medium" : "low";
      const competitors = best.competitors_cited.slice(0, 3).join(", ");

      return {
        id: stableId(group.map((e) => e.id)),
        type: "outreach" as ActionType,
        severity,
        title: `Pitch "${best.article_title}" in ${best.publication}`,
        description: `This article (${traffic.toLocaleString()} monthly readers) mentions ${competitors} but not you. Reaching out to the author with a data point or quote opportunity can earn a mention that AI systems will then cite.`,
        created_at: best.created_at,
        source_url: best.article_url,
        source_event_ids: group.map((e) => e.id),
        status: "active",
      };
    });
  },
};

// ─── handler 4: competitor_cited_instead → reddit / outreach / content ─
//
// source_type → action type: article → outreach, reddit → reddit, youtube → content.
// Aggregate by competitor_brand (7 brands). Take the most prominent event
// per brand (lowest citation position). Severity: pos 1 → high, ≤ 3 → medium, else low.
// Cap at top 4.

const SOURCE_TYPE_TO_ACTION: Record<string, ActionType> = {
  article: "outreach",
  reddit: "reddit",
  youtube: "content",
};

const competitorCitedHandler: EventTypeHandler = {
  eventType: "competitor_cited_instead",
  process(events) {
    const typed = events as CompetitorCitedInsteadEvent[];
    const byBrand = groupBy(typed, (e) => e.competitor_brand);
    const actions: Action[] = [];

    const positionMap = new Map<string, number>();

    for (const [brand, group] of byBrand) {
      // Most prominent = lowest position number
      const best = group.reduce((top, e) =>
        e.position < top.position ? e : top,
      );
      const severity: Severity =
        best.position === 1 ? "high" : best.position <= 3 ? "medium" : "low";
      const actionType = SOURCE_TYPE_TO_ACTION[best.source_type] ?? "content";

      const sourceLabel =
        best.source_type === "article"
          ? `the article "${best.source_title}"`
          : best.source_type === "reddit"
            ? `a Reddit thread`
            : `a YouTube video`;

      const actionVerb =
        actionType === "outreach"
          ? "Reach out to the author of"
          : actionType === "reddit"
            ? "Engage with"
            : "Create a video or guide to compete with";

      const id = stableId(group.map((e) => e.id));
      positionMap.set(id, best.position);

      actions.push({
        id,
        type: actionType,
        severity,
        title: `${brand} cited instead of you at position ${best.position}`,
        description: `${brand} appeared at citation position ${best.position} via ${sourceLabel}. ${actionVerb} this source to reduce ${brand}'s AI citation advantage.`,
        created_at: best.created_at,
        source_url: best.source_url,
        source_event_ids: group.map((e) => e.id),
        status: "active",
      });
    }

    return actions
      .sort((a, b) => {
        const sevDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
        if (sevDiff !== 0) return sevDiff;
        return (positionMap.get(a.id) ?? 99) - (positionMap.get(b.id) ?? 99);
      })
      .slice(0, 4);
  },
};

// ─── registry + main export ────────────────────────────────────────────
//
// Adding a 5th event type = one new handler + one row in HANDLERS. No refactor.

const HANDLERS: EventTypeHandler[] = [
  redditHandler,
  citationMissedHandler,
  articlePublishedHandler,
  competitorCitedHandler,
];

export function deriveActions(events: MonitoringEvent[]): Action[] {
  const byType = groupBy(events, (e) => e.event_type);
  return HANDLERS
    .flatMap((h) => h.process(byType.get(h.eventType) ?? []))
    .sort(bySeverityThenDate)
    .slice(0, 30);
}
