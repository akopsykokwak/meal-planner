import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, initialsOf } from "./Avatar";

const base = { displayName: "Camille Coin" };

describe("Avatar", () => {
  it("affiche la photo en priorité", () => {
    render(<Avatar user={{ ...base, avatar: { url: "/uploads/avatars/a.webp", emoji: "🦊", color: "sun" } }} />);
    const img = screen.getByRole("img", { name: "Avatar de Camille Coin" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", expect.stringContaining("/uploads/avatars/a.webp"));
  });

  it("affiche l'emoji sur sa couleur à défaut de photo", () => {
    render(<Avatar user={{ ...base, avatar: { url: null, emoji: "🦊", color: "sky" } }} />);
    const avatar = screen.getByRole("img", { name: "Avatar de Camille Coin" });
    expect(avatar).toHaveTextContent("🦊");
    expect(avatar.className).toContain("bg-meal-dinner");
  });

  it("affiche les initiales sans photo ni emoji", () => {
    render(<Avatar user={{ ...base, avatar: { url: null, emoji: null, color: null } }} />);
    expect(screen.getByRole("img", { name: "Avatar de Camille Coin" })).toHaveTextContent("CC");
  });
});

describe("initialsOf", () => {
  it("prend la première lettre des deux premiers mots, ou les deux premières d'un mot seul", () => {
    expect(initialsOf("camille coin dupont")).toBe("CC");
    expect(initialsOf("bob")).toBe("BO");
    expect(initialsOf("  ")).toBe("?");
  });
});
