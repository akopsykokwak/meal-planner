import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CurrentUser } from "@/lib/types";
import { PreferencesForm } from "./PreferencesForm";

const mutateAsync = vi.fn();

vi.mock("@/hooks/useProfile", () => ({
  useUpdateProfile: () => ({ mutateAsync, isPending: false }),
}));

const user: CurrentUser = {
  id: "u1",
  email: "camille@example.com",
  displayName: "Camille",
  avatar: { url: null, emoji: null, color: null },
  householdType: "DUO",
  householdSize: 2,
  weekStartsOn: "MONDAY",
  hiddenMealTypes: [],
  disabledNotifications: [],
};

describe("PreferencesForm", () => {
  beforeEach(() => mutateAsync.mockReset());

  it("ne demande le nombre de personnes que pour une famille", async () => {
    render(<PreferencesForm user={user} />);
    expect(screen.queryByLabelText("Nombre de personnes")).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/Famille/));
    expect(screen.getByLabelText("Nombre de personnes")).toHaveValue(3);
  });

  it("enregistre le foyer, le premier jour et les repas masqués", async () => {
    mutateAsync.mockResolvedValueOnce({ ...user, householdType: "SOLO", householdSize: 1 });
    render(<PreferencesForm user={user} />);

    await userEvent.click(screen.getByLabelText(/Solo/));
    await userEvent.click(screen.getByLabelText("Dimanche"));
    await userEvent.click(screen.getByLabelText("Collation"));
    await userEvent.click(screen.getByLabelText("Rappel pour préparer la semaine suivante"));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer les préférences" }));

    expect(mutateAsync).toHaveBeenCalledWith({
      householdType: "SOLO",
      householdSize: 1,
      weekStartsOn: "SUNDAY",
      hiddenMealTypes: ["SNACK"],
      disabledNotifications: ["PLAN_NEXT_WEEK"],
    });
  });

  it("refuse de masquer tous les types de repas", async () => {
    render(<PreferencesForm user={{ ...user, hiddenMealTypes: ["BREAKFAST", "LUNCH", "DINNER"] }} />);

    await userEvent.click(screen.getByLabelText("Collation"));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer les préférences" }));

    expect(await screen.findByText("Au moins un type de repas doit rester affiché")).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
