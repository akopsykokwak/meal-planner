import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TagBadge } from "./TagBadge";

describe("TagBadge", () => {
  it("affiche le nom du tag", () => {
    render(<TagBadge tag={{ name: "Maison", colorKey: "maison" }} />);
    expect(screen.getByText("Maison")).toBeInTheDocument();
  });

  it("applique une classe de couleur différente selon le tag", () => {
    const { rerender } = render(<TagBadge tag={{ name: "Sain", colorKey: "sain" }} />);
    expect(screen.getByText("Sain").className).toContain("tag-sain");

    rerender(<TagBadge tag={{ name: "Festif", colorKey: "festif" }} />);
    expect(screen.getByText("Festif").className).toContain("tag-festif");
  });
});
