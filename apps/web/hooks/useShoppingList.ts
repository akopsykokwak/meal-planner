"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api-client";
import type { ShoppingListItem } from "@/lib/types";

export function useShoppingList(weekStart: string) {
  return useQuery({
    queryKey: ["shopping-list", weekStart],
    queryFn: () => api.getShoppingList(weekStart),
  });
}

export function useToggleShoppingListItem(weekStart: string) {
  const queryClient = useQueryClient();
  const queryKey = ["shopping-list", weekStart];

  return useMutation({
    mutationFn: (item: Pick<ShoppingListItem, "ingredientName" | "unit" | "checked">) =>
      api.updateShoppingListItem({ weekStart, ...item }),
    onMutate: async (item) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ShoppingListItem[]>(queryKey);
      queryClient.setQueryData<ShoppingListItem[]>(queryKey, (current) =>
        current?.map((entry) =>
          entry.ingredientName === item.ingredientName && entry.unit === item.unit
            ? { ...entry, checked: item.checked }
            : entry,
        ),
      );
      return { previous };
    },
    onError: (_error, _item, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
