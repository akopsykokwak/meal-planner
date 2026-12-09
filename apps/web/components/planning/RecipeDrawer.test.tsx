import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { RecipeDrawer } from "./RecipeDrawer";

function DrawerHarness() {
  const [open, setOpen] = useState(false);
  return (
    <RecipeDrawer open={open} onOpenChange={setOpen}>
      <button type="button">Recette dans le panneau</button>
    </RecipeDrawer>
  );
}

function renderDrawer() {
  render(<DrawerHarness />);
  const toggle = screen.getByRole("button", { name: /mes recettes/ });
  const panel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  return { toggle, panel };
}

describe("RecipeDrawer", () => {
  it("est fermé par défaut et son contenu n'est pas atteignable", () => {
    const { toggle, panel } = renderDrawer();
    expect(toggle).toHaveAccessibleName("Afficher mes recettes");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveTextContent("«");
    expect(panel).toHaveAttribute("inert");
  });

  it("s'ouvre puis se referme au clic sur le bouton", async () => {
    const { toggle, panel } = renderDrawer();

    await userEvent.click(toggle);
    expect(toggle).toHaveAccessibleName("Masquer mes recettes");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveTextContent("»");
    expect(panel).not.toHaveAttribute("inert");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("inert");
  });

  it("se referme avec Échap", async () => {
    const { toggle, panel } = renderDrawer();
    await userEvent.click(toggle);
    await userEvent.click(screen.getByRole("button", { name: "Recette dans le panneau" }));

    await userEvent.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("inert");
  });
});
