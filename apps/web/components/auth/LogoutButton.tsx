"use client";

import { useRouter } from "next/navigation";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";

export function LogoutButton({ variant }: { variant: "sidebar" | "header" }) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  async function handleLogout() {
    await logout.mutateAsync();
    router.replace("/connexion");
    router.refresh();
  }

  if (variant === "header") {
    return (
      <button
        type="button"
        onClick={handleLogout}
        disabled={logout.isPending}
        aria-label={user ? `Se déconnecter (${user.email})` : "Se déconnecter"}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-ink shadow-card disabled:opacity-50"
      >
        <span aria-hidden>⎋</span>
      </button>
    );
  }

  return (
    <div className="mt-auto flex flex-col gap-1 px-1">
      {user && (
        <p className="truncate text-xs text-muted" title={user.email}>
          {user.email}
        </p>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={logout.isPending}
        className="self-start text-sm font-medium text-ink underline disabled:opacity-50"
      >
        Se déconnecter
      </button>
    </div>
  );
}
