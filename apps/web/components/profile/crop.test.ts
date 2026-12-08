import { describe, expect, it } from "vitest";
import { clampCrop, sourceRect } from "./crop";

const FRAME = 240;

describe("recadrage d'avatar", () => {
  it("sans zoom ni décalage, prend le carré central de l'image", () => {
    const rect = sourceRect({ zoom: 1, offsetX: 0, offsetY: 0 }, 800, 600, FRAME);
    expect(rect).toEqual({ x: 100, y: 0, size: 600 });
  });

  it("zoomer réduit la zone source autour du centre", () => {
    const rect = sourceRect({ zoom: 2, offsetX: 0, offsetY: 0 }, 800, 600, FRAME);
    expect(rect).toEqual({ x: 250, y: 150, size: 300 });
  });

  it("empêche de déplacer l'image au point de laisser une bande vide", () => {
    const clamped = clampCrop({ zoom: 1, offsetX: 500, offsetY: 50 }, 800, 600, FRAME);
    // Image affichée en 320×240 : 40 px de marge horizontale de chaque côté, aucune verticale.
    expect(clamped).toEqual({ zoom: 1, offsetX: 40, offsetY: 0 });
    const rect = sourceRect(clamped, 800, 600, FRAME);
    expect(rect.x).toBe(0);
  });

  it("borne le zoom entre 1 et le maximum", () => {
    expect(clampCrop({ zoom: 0.2, offsetX: 0, offsetY: 0 }, 400, 400, FRAME).zoom).toBe(1);
    expect(clampCrop({ zoom: 10, offsetX: 0, offsetY: 0 }, 400, 400, FRAME).zoom).toBe(4);
  });
});
