import { TAG_COLOR_BADGE_CLASSES } from "@/lib/tag-colors";
import type { Tag } from "@/lib/types";

export function TagBadge({ tag }: { tag: Pick<Tag, "name" | "colorKey"> }) {
  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${TAG_COLOR_BADGE_CLASSES[tag.colorKey]}`}
    >
      {tag.name}
    </span>
  );
}
