"use client";

import { Suspense } from "react";
import { addWeeks } from "shared";
import { useSelectedWeek } from "@/hooks/useSelectedWeek";
import { WeekHeader } from "@/components/planning/WeekHeader";
import { WeekGridDesktop } from "@/components/planning/WeekGridDesktop";
import { MobilePlanning } from "@/components/planning/MobilePlanning";
import { WeekStatsCards } from "@/components/planning/WeekStatsCards";

function PlanningContent() {
  const { weekStart, setWeekStart } = useSelectedWeek();

  return (
    // `lg:pr-20` : espace entre le contenu et l'onglet du tiroir « Mes recettes » (fixé au bord droit).
    <div className="flex flex-col gap-4 p-4 lg:p-8 lg:pr-20">
      <WeekHeader
        weekStart={weekStart}
        onPrevWeek={() => setWeekStart(addWeeks(weekStart, -1))}
        onNextWeek={() => setWeekStart(addWeeks(weekStart, 1))}
      />

      <WeekStatsCards weekStart={weekStart} />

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
