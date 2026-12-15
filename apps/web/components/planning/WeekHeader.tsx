import { formatWeekRangeFr } from "shared";
import { NotificationBell } from "@/components/notifications/NotificationBell";

type WeekHeaderProps = {
  weekStart: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
};

export function WeekHeader({ weekStart, onPrevWeek, onNextWeek }: WeekHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-ink">📅 Planning de la semaine</h1>
        <p className="text-sm text-muted">{formatWeekRangeFr(weekStart)}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevWeek}
          aria-label="Semaine précédente"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-ink hover:bg-cream"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={onNextWeek}
          aria-label="Semaine suivante"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-ink hover:bg-cream"
        >
          ›
        </button>
        <div className="ml-4 hidden border-l border-border-subtle pl-6 lg:block">
          <NotificationBell />
        </div>
      </div>
    </div>
  );
}
