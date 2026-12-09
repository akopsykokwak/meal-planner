import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { UserBadge } from "@/components/profile/UserBadge";
import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./NavLink";

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-6 overflow-y-auto bg-sidebar px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:self-start">
      <div className="flex items-center gap-2 px-1">
        <span className="text-2xl" aria-hidden>
          🌿
        </span>
        <div>
          <p className="font-semibold text-ink">Miam Planner</p>
          <p className="text-xs text-muted">Mange bien, vis bien 🌿</p>
        </div>
      </div>

      <nav aria-label="Navigation principale" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} variant="sidebar" />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <UserBadge />
        <LogoutButton />
      </div>

      <Link
        href="/courses"
        className="flex items-center justify-center gap-2 rounded-pill bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground shadow-card transition-opacity hover:opacity-90"
      >
        🛒 Liste de courses
      </Link>
    </aside>
  );
}
