import { describe, expect, it } from "vitest";
import { normalizeApiProxyTarget } from "./api-proxy-target";

describe("normalizeApiProxyTarget", () => {
  it("ajoute https:// au domaine copié depuis Railway", () => {
    expect(normalizeApiProxyTarget("miam-api.up.railway.app")).toBe("https://miam-api.up.railway.app");
  });

  it("garde le schéma fourni et retire le / final et les espaces", () => {
    expect(normalizeApiProxyTarget(" https://miam-api.up.railway.app/ ")).toBe(
      "https://miam-api.up.railway.app",
    );
    expect(normalizeApiProxyTarget("http://localhost:4000")).toBe("http://localhost:4000");
  });

  it("renvoie undefined si la variable est absente ou vide", () => {
    expect(normalizeApiProxyTarget(undefined)).toBeUndefined();
    expect(normalizeApiProxyTarget("  ")).toBeUndefined();
  });
});
