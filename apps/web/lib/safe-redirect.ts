// N'accepte qu'un chemin interne : refuse les URL absolues et les "//hote" (redirection
// ouverte vers un site tiers via `?suivant=`).
export function safeRedirectPath(value: string | string[] | undefined): string {
  const path = Array.isArray(value) ? value[0] : value;
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return "/";
  }
  return path;
}
