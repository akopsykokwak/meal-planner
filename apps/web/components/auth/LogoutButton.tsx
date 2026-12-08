"use client";

import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/useAuth";

export function LogoutButton() {
  const router = useRouter();
  const logout = useLogout();

  async function handleLogout() {
    await logout.mutateAsync();
    router.replace("/connexion");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={logout.isPending}
      className="self-start px-1 text-sm font-medium text-ink underline disabled:opacity-50"
    >
      Se déconnecter
    </button>
  );
}
