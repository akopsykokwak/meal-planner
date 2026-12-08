import type { TagColorKey } from "shared";

export const TAG_COLOR_BADGE_CLASSES: Record<TagColorKey, string> = {
  maison: "bg-tag-maison/15 text-tag-maison border-tag-maison/30",
  sain: "bg-tag-sain/15 text-tag-sain border-tag-sain/30",
  rapide: "bg-tag-rapide/15 text-tag-rapide border-tag-rapide/30",
  vegetarien: "bg-tag-vegetarien/15 text-tag-vegetarien border-tag-vegetarien/30",
  festif: "bg-tag-festif/15 text-tag-festif border-tag-festif/30",
  neutral: "bg-tag-neutral/15 text-tag-neutral border-tag-neutral/30",
};

export const TAG_COLOR_SWATCH_CLASSES: Record<TagColorKey, string> = {
  maison: "bg-tag-maison",
  sain: "bg-tag-sain",
  rapide: "bg-tag-rapide",
  vegetarien: "bg-tag-vegetarien",
  festif: "bg-tag-festif",
  neutral: "bg-tag-neutral",
};
