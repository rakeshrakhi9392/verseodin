import type { ReactNode } from "react";

interface PanelCardProps {
  title: string;
  children: ReactNode;
}

export function PanelCard({ title, children }: PanelCardProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-100 px-3 py-2.5 sm:px-4">
        <h2 className="text-sm font-semibold tracking-tight text-gray-900">
          {title}
        </h2>
      </header>
      <div className="px-1 py-1 sm:px-2">{children}</div>
    </section>
  );
}
