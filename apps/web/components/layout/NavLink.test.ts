import { describe, expect, it } from "vitest";
import { isNavItemActive } from "./NavLink";

describe("isNavItemActive", () => {
  it("garde l'onglet actif sur ses sous-pages", () => {
    expect(isNavItemActive("/recettes", "/recettes")).toBe(true);
    expect(isNavItemActive("/recettes", "/recettes/nouvelle")).toBe(true);
    expect(isNavItemActive("/recettes", "/recettes/abc/modifier")).toBe(true);
  });

  it("n'active pas un onglet au préfixe seulement semblable", () => {
    expect(isNavItemActive("/recettes", "/recettesxyz")).toBe(false);
    expect(isNavItemActive("/courses", "/recettes/nouvelle")).toBe(false);
  });

  it("n'active « Planning » que sur l'accueil", () => {
    expect(isNavItemActive("/", "/")).toBe(true);
    expect(isNavItemActive("/", "/recettes/nouvelle")).toBe(false);
  });
});
