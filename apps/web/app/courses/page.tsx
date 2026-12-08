"use client";

import { Suspense } from "react";
import { addWeeks } from "shared";
import { useSelectedWeek } from "@/hooks/useSelectedWeek";
import { useShoppingList, useToggleShoppingListItem } from "@/hooks/useShoppingList";
import { WeekHeader } from "@/components/planning/WeekHeader";
import { ShoppingListItemRow } from "@/components/shopping-list/ShoppingListItemRow";

function CoursesContent() {
  const { weekStart, setWeekStart } = useSelectedWeek();
  const { data: items, isLoading, isError } = useShoppingList(weekStart);
  const toggleItem = useToggleShoppingListItem(weekStart);

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-8">
      <WeekHeader
        weekStart={weekStart}
        onPrevWeek={() => setWeekStart(addWeeks(weekStart, -1))}
        onNextWeek={() => setWeekStart(addWeeks(weekStart, 1))}
      />
      <h2 className="text-lg font-semibold text-ink">🛒 Liste de courses</h2>

      {isLoading && <p className="text-sm text-muted">Chargement de la liste…</p>}
      {isError && (
        <p className="text-sm text-tag-festif">Impossible de charger la liste de courses.</p>
      )}
      {!isLoading && !isError && items?.length === 0 && (
        <p className="text-sm text-muted">
          Aucun repas planifié cette semaine : rien à acheter pour l&apos;instant.
        </p>
      )}

      <div className="flex max-w-xl flex-col gap-2">
        {items?.map((item) => (
          <ShoppingListItemRow
            key={`${item.ingredientName}-${item.unit}`}
            item={item}
            onToggle={(checked) =>
              toggleItem.mutate({ ingredientName: item.ingredientName, unit: item.unit, checked })
            }
          />
        ))}
      </div>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="p-4 lg:p-8" />}>
      <CoursesContent />
    </Suspense>
  );
}
