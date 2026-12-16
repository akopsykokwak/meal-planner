/**
 * Normalise l'URL de l'API relayée en production (`API_PROXY_TARGET`). Railway affiche son
 * domaine public sans schéma (`miam-api.up.railway.app`) : copié tel quel, il faisait échouer
 * le build (Next exige une destination de rewrite en `http(s)://`). On ajoute donc `https://`
 * si besoin et on retire le `/` final. Renvoie `undefined` si la variable est vide.
 */
export function normalizeApiProxyTarget(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withScheme.replace(/\/+$/, "");
}

export const API_PROXY_TARGET = normalizeApiProxyTarget(process.env.API_PROXY_TARGET);
