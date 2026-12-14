import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MealType } from "shared";
import type { PlannedMeal, Tag } from "@/lib/types";
import { WeekStatsCards } from "./WeekStatsCards";

let planning: { data?: PlannedMeal[]; isError: boolean };

vi.mock("@/hooks/usePlanning", () => ({ usePlanning: () => planning }));
vi.mock("@/hooks/usePreferences", () => ({
  usePreferences: () => ({ visibleMealTypes: ["BREAKFAST", "LUNCH", "DINNER"] }),
}));

const veggie: Tag = { id: "t1", name: "Légumes", colorKey: "vegetarien" };
const homemade: Tag = { id: "t2", name: "Fait main", colorKey: "maison" };

function meal(id: string, date: string, mealType: MealType, tags: Tag[]): PlannedMeal {
  return {
    id,
    date,
    mealType,
    multiplier: 1,
    recipe: { id: `r-${id}`, name: "Plat", emoji: "🍲", photoUrl: null, mealType, tags },
  };
}

function card(label: string) {
  return within(screen.getByText(label).closest("li")!);
}

describe("WeekStatsCards", () => {
  beforeEach(() => {
    planning = { data: undefined, isError: false };
  });

  it("affiche les statistiques de la semaine, catégories reconnues à la couleur du tag", () => {
    planning.data = [
      meal("1", "2026-12-14", "LUNCH", [veggie]),
      meal("2", "2026-12-14", "LUNCH", [homemade]),
      meal("3", "2026-12-15", "DINNER", [veggie, homemade]),
      meal("4", "2026-12-16", "DINNER", []),
    ];
    render(<WeekStatsCards weekStart="2026-12-14" />);

    expect(card("Repas").getByText("4")).toBeInTheDocument();
    expect(card("Végét.").getByText("2")).toBeInTheDocument();
    expect(card("Végét.").getByText("50 % des repas")).toBeInTheDocument();
    expect(card("Maison").getByText("2")).toBeInTheDocument();
    expect(card("Rapides").getByText("0")).toBeInTheDocument();
    expect(card("Planifié").getByText("14 %")).toBeInTheDocument();
    expect(card("Planifié").getByText("3 / 21 cases")).toBeInTheDocument();
  });

  it("affiche des tirets pendant le chargement", () => {
    render(<WeekStatsCards weekStart="2026-12-14" />);
    expect(card("Repas").getByText("–")).toBeInTheDocument();
  });

  it("ne s'affiche pas en cas d'erreur", () => {
    planning.isError = true;
    render(<WeekStatsCards weekStart="2026-12-14" />);
    expect(screen.queryByLabelText("Statistiques de la semaine")).not.toBeInTheDocument();
  });
});
