"use client";

import Link from "next/link";
import { useCurrentUser } from "@/hooks/useAuth";
import { Avatar } from "./Avatar";

/** Avatar + pseudo menant à la page profil ; `compact` n'affiche que l'avatar (en-tête mobile). */
export function UserBadge({ compact = false }: { compact?: boolean }) {
  const { data: user } = useCurrentUser();
  if (!user) return null;

  if (compact) {
    return (
      <Link href="/profil" aria-label={`Mon profil (${user.displayName})`} className="rounded-full shadow-card">
        <Avatar user={user} size="sm" />
      </Link>
    );
  }

  return (
    <Link
      href="/profil"
      className="flex items-center gap-3 rounded-card px-1 py-1 transition-colors hover:bg-white/60"
    >
      <Avatar user={user} size="md" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-semibold text-ink">{user.displayName}</span>
        <span className="text-xs text-muted">Mon profil</span>
      </span>
    </Link>
  );
}
