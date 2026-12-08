import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("garde un chemin interne", () => {
    expect(safeRedirectPath("/recettes?tag=Sain")).toBe("/recettes?tag=Sain");
  });

  it("retombe sur l'accueil pour une URL externe ou absente", () => {
    expect(safeRedirectPath(undefined)).toBe("/");
    expect(safeRedirectPath("https://exemple.com")).toBe("/");
    expect(safeRedirectPath("//exemple.com")).toBe("/");
    expect(safeRedirectPath("/\\exemple.com")).toBe("/");
  });
});
