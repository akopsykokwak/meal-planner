"use client";

import type { ShoppingListItem } from "@/lib/types";

function formatQuantity(quantity: number): string {
  return Number.isInteger(quantity) ? String(quantity) : quantity.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

type ShoppingListItemRowProps = {
  item: ShoppingListItem;
  onToggle: (checked: boolean) => void;
};

export function ShoppingListItemRow({ item, onToggle }: ShoppingListItemRowProps) {
  const id = `shopping-item-${item.ingredientName}-${item.unit}`;

  return (
    <label
      htmlFor={id}
      className="flex items-center gap-3 rounded-card bg-card px-4 py-3 shadow-card"
    >
      <input
        id={id}
        type="checkbox"
        checked={item.checked}
        onChange={(event) => onToggle(event.target.checked)}
        className="h-5 w-5 shrink-0 rounded border-border-subtle accent-tag-sain"
      />
      <span className={`flex-1 text-sm ${item.checked ? "text-muted line-through" : "text-ink"}`}>
        {item.displayName}
      </span>
      <span className={`text-sm ${item.checked ? "text-muted line-through" : "text-muted"}`}>
        {formatQuantity(item.quantity)} {item.unit}
      </span>
    </label>
  );
}
