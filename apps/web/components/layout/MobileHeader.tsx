import Link from "next/link";

export function MobileHeader() {
  return (
    <header className="flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
      <div className="flex items-center gap-2">
        <span className="text-xl" aria-hidden>
          🌿
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">Miam Planner</p>
          <p className="text-xs text-muted">Mange bien, vis bien</p>
        </div>
      </div>
      <Link
        href="/courses"
        aria-label="Liste de courses"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-card"
      >
        🛒
      </Link>
    </header>
  );
}
