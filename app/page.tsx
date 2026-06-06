import Link from "next/link";
import { ArrowRight, BarChart3, ListChecks } from "lucide-react";

const features = [
  {
    href: "/traffic",
    route: "/traffic",
    title: "AI Traffic Dashboard",
    description:
      "Stacked bar chart of AI bot visits, legend toggles, Top Pages, and Top Crawlers — built from ~100k seeded records.",
    icon: BarChart3,
    accent: "text-emerald-600 bg-emerald-50 ring-emerald-100",
  },
  {
    href: "/actions",
    route: "/actions",
    title: "Action Centre",
    description:
      "Prioritized triage queue of derived recommendations with Accept / Dismiss and localStorage persistence.",
    icon: ListChecks,
    accent: "text-blue-600 bg-blue-50 ring-blue-100",
  },
] as const;

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            Verseodin
          </h1>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-gray-300 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${feature.accent}`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 flex-shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-500"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-600">
                    {feature.route}
                  </code>
                  <h2 className="mt-2 text-base font-semibold text-gray-900">
                    {feature.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                    {feature.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
