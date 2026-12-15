import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { RecipeDrawer } from "./RecipeDrawer";

const onSlotClick = vi.fn();
const onSlotPointerDown = vi.fn();

function DrawerHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={onSlotClick} onPointerDown={onSlotPointerDown}>
        Case du planning
      </button>
      <RecipeDrawer open={open} onOpenChange={setOpen}>
        <button type="button">Recette dans le panneau</button>
      </RecipeDrawer>
    </>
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

  it("se referme au clic en dehors, mais pas au clic dans le panneau", async () => {
    const { toggle } = renderDrawer();
    await userEvent.click(toggle);

    await userEvent.click(screen.getByRole("button", { name: "Recette dans le panneau" }));
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("button", { name: "Case du planning" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("le clic qui referme n'agit pas sur l'élément en dessous, le suivant si", async () => {
    onSlotClick.mockReset();
    onSlotPointerDown.mockReset();
    const { toggle } = renderDrawer();
    const slot = screen.getByRole("button", { name: "Case du planning" });
    await userEvent.click(toggle);

    await userEvent.click(slot);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(onSlotPointerDown).not.toHaveBeenCalled();
    expect(onSlotClick).not.toHaveBeenCalled();

    await userEvent.click(slot);
    expect(onSlotPointerDown).toHaveBeenCalledTimes(1);
    expect(onSlotClick).toHaveBeenCalledTimes(1);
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
