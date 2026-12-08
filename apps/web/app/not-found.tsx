import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 p-8 text-center">
      <span className="text-4xl" aria-hidden>
        🧭
      </span>
      <h1 className="text-xl font-semibold text-ink">Page introuvable</h1>
      <p className="max-w-sm text-sm text-muted">
        Cette page n&apos;existe pas ou la ressource demandée a été supprimée.
      </p>
      <Link
        href="/"
        className="rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-card"
      >
        Retour au planning
      </Link>
    </div>
  );
}
