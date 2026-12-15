"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { today } from "shared";
import * as api from "@/lib/api-client";
import type { UserNotification } from "@/lib/types";

export const NOTIFICATIONS_KEY = ["notifications"] as const;

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

/** Notifications du jour civil du navigateur, rafraîchies régulièrement (passage à minuit). */
export function useNotifications() {
  const date = today();
  return useQuery({
    queryKey: [...NOTIFICATIONS_KEY, date],
    queryFn: () => api.listNotifications(date),
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (keys: string[]) => api.markNotificationsRead(keys),
    onMutate: (keys) => {
      queryClient.setQueriesData<UserNotification[]>({ queryKey: NOTIFICATIONS_KEY }, (current) =>
        current?.map((notification) =>
          keys.includes(notification.key) ? { ...notification, read: true } : notification,
        ),
      );
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });
}
