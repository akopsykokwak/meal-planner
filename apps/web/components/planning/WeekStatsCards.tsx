"use client";

import { computeWeekStats, percentOf } from "shared";
import { usePlanning } from "@/hooks/usePlanning";
import { usePreferences } from "@/hooks/usePreferences";

type StatCard = {
  label: string;
  emoji: string;
  value: string;
  detail: string;
  accentClass: string;
};

function shareDetail(count: number, meals: number): string {
  return `${percentOf(count, meals)} % des repas`;
}

export function WeekStatsCards({ weekStart }: { weekStart: string }) {
  const { data: meals, isError } = usePlanning(weekStart);
  const { visibleMealTypes } = usePreferences();

  if (isError) return null;

  const stats = meals ? computeWeekStats(meals, visibleMealTypes) : null;
  const pending = "–";

  const cards: StatCard[] = [
    {
      label: "Repas",
      emoji: "🍽️",
      value: stats ? String(stats.meals) : pending,
      detail: "planifiés",
      accentClass: "bg-accent",
    },
    {
      label: "Végét.",
      emoji: "🥕",
      value: stats ? String(stats.vegetarian) : pending,
      detail: stats ? shareDetail(stats.vegetarian, stats.meals) : "",
      accentClass: "bg-tag-vegetarien",
    },
    {
      label: "Maison",
      emoji: "🏠",
      value: stats ? String(stats.homemade) : pending,
      detail: stats ? shareDetail(stats.homemade, stats.meals) : "",
      accentClass: "bg-tag-maison",
    },
    {
      label: "Rapides",
      emoji: "⚡",
      value: stats ? String(stats.quick) : pending,
      detail: stats ? shareDetail(stats.quick, stats.meals) : "",
      accentClass: "bg-tag-rapide",
    },
    {
      label: "Planifié",
      emoji: "📅",
      value: stats ? `${stats.plannedPercent} %` : pending,
      detail: stats ? `${stats.filledSlots} / ${stats.totalSlots} cases` : "",
      accentClass: "bg-tag-sain",
    },
  ];

  return (
    <section aria-label="Statistiques de la semaine" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-3 lg:grid lg:grid-cols-5">
        {cards.map((card) => (
          <li
            key={card.label}
            className="relative flex min-w-36 shrink-0 flex-col gap-1 overflow-hidden rounded-card bg-card p-4 pl-5 shadow-card lg:min-w-0"
          >
            <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${card.accentClass}`} />
            <span className="text-sm text-muted">
              <span aria-hidden>{card.emoji} </span>
              {card.label}
            </span>
            <span className="text-2xl font-semibold text-ink" aria-live="polite">
              {card.value}
            </span>
            <span className="min-h-4 text-xs text-muted">{card.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
