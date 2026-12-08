"use client";

import { useState } from "react";
import { TAG_COLOR_KEYS, type TagColorKey } from "shared";
import { useCreateTag } from "@/hooks/useTags";
import { TAG_COLOR_SWATCH_CLASSES } from "@/lib/tag-colors";
import type { Tag } from "@/lib/types";
import { TagBadge } from "./TagBadge";

type TagPickerProps = {
  tags: Tag[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
};

export function TagPicker({ tags, selectedIds, onChange }: TagPickerProps) {
  const createTag = useCreateTag();
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<TagColorKey>("neutral");
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  }

  async function handleCreate() {
    if (!newName.trim()) return;
    setError(null);
    try {
      const tag = await createTag.mutateAsync({ name: newName.trim(), colorKey: newColor });
      onChange([...selectedIds, tag.id]);
      setNewName("");
      setIsCreating(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de créer le tag.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => {
          const selected = selectedIds.includes(tag.id);
          return (
            <button
              type="button"
              key={tag.id}
              onClick={() => toggle(tag.id)}
              aria-pressed={selected}
              className={selected ? "opacity-100" : "opacity-40 hover:opacity-70"}
            >
              <TagBadge tag={tag} />
            </button>
          );
        })}
      </div>

      {isCreating ? (
        <div className="flex flex-wrap items-center gap-2 rounded-card border border-border-subtle p-2">
          <input
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Nom du tag"
            aria-label="Nom du nouveau tag"
            className="min-w-[120px] flex-1 rounded-card border border-border-subtle px-2 py-1 text-sm"
          />
          <div role="radiogroup" aria-label="Couleur du tag" className="flex gap-1">
            {TAG_COLOR_KEYS.map((key) => (
              <button
                type="button"
                key={key}
                role="radio"
                aria-checked={newColor === key}
                aria-label={key}
                onClick={() => setNewColor(key)}
                className={`h-6 w-6 rounded-full ${TAG_COLOR_SWATCH_CLASSES[key]} ${
                  newColor === key ? "ring-2 ring-ink ring-offset-1" : ""
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleCreate}
            disabled={createTag.isPending}
            className="rounded-pill bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
          >
            Ajouter
          </button>
          <button type="button" onClick={() => setIsCreating(false)} className="text-xs text-muted">
            Annuler
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="self-start text-xs font-medium text-tag-rapide hover:underline"
        >
          + Nouveau tag
        </button>
      )}
      {error && <p className="text-xs text-tag-festif">{error}</p>}
    </div>
  );
}
