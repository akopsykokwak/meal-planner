"use client";

import { Suspense } from "react";
import { addWeeks } from "shared";
import { useSelectedWeek } from "@/hooks/useSelectedWeek";
import { WeekHeader } from "@/components/planning/WeekHeader";
import { WeekGridDesktop } from "@/components/planning/WeekGridDesktop";
import { MobilePlanning } from "@/components/planning/MobilePlanning";

function PlanningContent() {
  const { weekStart, setWeekStart } = useSelectedWeek();

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-8">
      <WeekHeader
        weekStart={weekStart}
        onPrevWeek={() => setWeekStart(addWeeks(weekStart, -1))}
        onNextWeek={() => setWeekStart(addWeeks(weekStart, 1))}
      />

      <div className="hidden lg:block">
        <WeekGridDesktop weekStart={weekStart} />
      </div>

      <div className="lg:hidden">
        <MobilePlanning weekStart={weekStart} />
      </div>
    </div>
  );
}

export default function PlanningPage() {
  return (
    <Suspense fallback={<div className="p-4 lg:p-8" />}>
      <PlanningContent />
    </Suspense>
  );
}
