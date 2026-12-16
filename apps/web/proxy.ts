import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "miam_session";
const AUTH_PAGES = ["/connexion", "/inscription"];

// Vérification optimiste (présence du cookie uniquement) : l'API reste seule juge de la
// validité de la session et renvoie 401 si elle a expiré. On ne redirige volontairement
// pas un cookie présent hors de /connexion : un cookie expiré provoquerait une boucle
// /connexion → / → 401 → /connexion.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (AUTH_PAGES.includes(pathname) || request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const url = new URL("/connexion", request.url);
  if (pathname !== "/") url.searchParams.set("suivant", `${pathname}${search}`);
  return NextResponse.redirect(url);
}

export const config = {
  // /api et /uploads sont relayés vers l'API (production) : elle gère elle-même l'authentification.
  matcher: ["/((?!api/|uploads/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
