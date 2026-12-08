import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10"
    >
      <div className="flex items-center gap-2">
        <span className="text-3xl" aria-hidden>
          🌿
        </span>
        <div>
          <p className="text-lg font-semibold text-ink">Miam Planner</p>
          <p className="text-xs text-muted">Mange bien, vis bien</p>
        </div>
      </div>
      <div className="w-full max-w-sm rounded-card bg-card p-6 shadow-card">{children}</div>
    </main>
  );
}
