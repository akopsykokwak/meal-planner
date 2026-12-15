"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreatePlannedMealInput, UpdatePlannedMealInput } from "shared";
import * as api from "@/lib/api-client";
import { NOTIFICATIONS_KEY } from "./useNotifications";

export function usePlanning(weekStart: string) {
  return useQuery({
    queryKey: ["planning", weekStart],
    queryFn: () => api.listPlanning(weekStart),
  });
}

export function useCreatePlannedMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePlannedMealInput) => api.createPlannedMeal(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planning"] });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });
}

export function useUpdatePlannedMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & UpdatePlannedMealInput) =>
      api.updatePlannedMeal(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planning"] });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });
}

export function useDeletePlannedMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deletePlannedMeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planning"] });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });
}
