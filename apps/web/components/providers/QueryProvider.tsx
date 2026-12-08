"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api-client";

function redirectToLoginOnUnauthorized(error: unknown) {
  if (error instanceof ApiError && error.code === "UNAUTHORIZED") {
    const next = `${window.location.pathname}${window.location.search}`;
    // Rechargement complet volontaire : purge tout l'état client de la session expirée.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/connexion?suivant=${encodeURIComponent(next)}`);
  }
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: redirectToLoginOnUnauthorized }),
        mutationCache: new MutationCache({ onError: redirectToLoginOnUnauthorized }),
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
