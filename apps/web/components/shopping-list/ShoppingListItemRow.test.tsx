import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ShoppingListItemRow } from "./ShoppingListItemRow";

const item = {
  ingredientName: "tomates",
  unit: "pièce",
  displayName: "Tomates",
  quantity: 3,
  checked: false,
};

describe("ShoppingListItemRow", () => {
  it("affiche le nom et la quantité", () => {
    render(<ShoppingListItemRow item={item} onToggle={vi.fn()} />);
    expect(screen.getByText("Tomates")).toBeInTheDocument();
    expect(screen.getByText("3 pièce")).toBeInTheDocument();
  });

  it("appelle onToggle avec le nouvel état au clic sur la case", async () => {
    const onToggle = vi.fn();
    render(<ShoppingListItemRow item={item} onToggle={onToggle} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("affiche le nom barré quand l'ingrédient est coché", () => {
    render(<ShoppingListItemRow item={{ ...item, checked: true }} onToggle={vi.fn()} />);
    expect(screen.getByText("Tomates")).toHaveClass("line-through");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});
