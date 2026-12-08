"use client";

import { WEEKDAY_LABELS_FR, today } from "shared";

type DaySelectorMobileProps = {
  dates: string[];
  selectedDate: string;
  datesWithMeals: Set<string>;
  onSelect: (date: string) => void;
};

export function DaySelectorMobile({
  dates,
  selectedDate,
  datesWithMeals,
  onSelect,
}: DaySelectorMobileProps) {
  return (
    <div aria-label="Choisir un jour" className="flex gap-1 overflow-x-auto">
      {dates.map((date, index) => {
        const isSelected = date === selectedDate;
        const isToday = date === today();
        const day = Number(date.split("-")[2]);
        return (
          <button
            key={date}
            type="button"
            aria-current={isSelected ? "date" : undefined}
            onClick={() => onSelect(date)}
            className="flex flex-1 flex-col items-center gap-1 rounded-card px-1 py-2"
          >
            <span className="text-[11px] font-semibold text-muted">{WEEKDAY_LABELS_FR[index]}</span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                isSelected
                  ? "bg-accent text-accent-foreground"
                  : isToday
                    ? "border border-accent text-ink"
                    : "text-ink"
              }`}
            >
              {day}
            </span>
            <span
              aria-hidden
              className={`h-1.5 w-1.5 rounded-full ${
                datesWithMeals.has(date) ? "bg-tag-rapide" : "bg-transparent"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
