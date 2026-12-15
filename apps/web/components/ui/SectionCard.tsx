import { useId, type ReactNode } from "react";

type SectionCardProps = {
  title: string;
  children: ReactNode;
  danger?: boolean;
};

/** Carte blanche titrée qui regroupe une partie d'une page ou d'un formulaire (profil, recette). */
export function SectionCard({ title, children, danger }: SectionCardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={`flex flex-col gap-4 rounded-card bg-card p-5 shadow-card ${danger ? "border border-tag-festif/40" : ""}`}
    >
      <h2 id={titleId} className={`text-base font-semibold ${danger ? "text-tag-festif" : "text-ink"}`}>
        {title}
      </h2>
      {children}
    </section>
  );
}
