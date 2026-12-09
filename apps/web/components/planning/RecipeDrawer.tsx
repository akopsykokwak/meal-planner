"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";

type RecipeDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

/**
 * Tiroir du planning (bureau), fixé au bord droit de l'écran et superposé à la grille. Fermé
 * par défaut : seul l'onglet « dépasse du bord. Au clic, le panneau coulisse vers la gauche ;
 * au clic sur », sur Échap ou sur un clic en dehors du tiroir, il ressort de l'écran.
 *
 * Le conteneur est `pointer-events-none` : la zone sous l'onglet reste transparente aux clics
 * et au glisser-déposer vers la grille. Seuls l'onglet et le panneau captent la souris. Fermé,
 * le panneau est `inert` (ni focus ni lecteur d'écran).
 *
 * Contrôlé par le parent, qui le referme au début d'un glisser-déposer pour libérer la grille.
 */
export function RecipeDrawer({ open, onOpenChange, children }: RecipeDrawerProps) {
  const panelId = useId();
  const drawerRef = useRef<HTMLDivElement>(null);
  const label = open ? "Masquer mes recettes" : "Afficher mes recettes";

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!drawerRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open, onOpenChange]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      onOpenChange(false);
    }
  }

  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 z-30 flex items-start pt-24">
      <div
        ref={drawerRef}
        onKeyDown={onKeyDown}
        className={`flex items-start transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0" : "translate-x-[22rem]"
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={label}
          title={label}
          className="pointer-events-auto flex h-24 w-8 items-center justify-center rounded-l-card bg-sidebar text-lg font-semibold text-ink shadow-card hover:bg-accent/40"
        >
          <span aria-hidden>{open ? "»" : "«"}</span>
        </button>
        <div
          id={panelId}
          inert={!open}
          className="pointer-events-auto flex h-[calc(100dvh-8rem)] w-[22rem] flex-col rounded-bl-card border-l border-border-subtle bg-sidebar p-4 shadow-card"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
