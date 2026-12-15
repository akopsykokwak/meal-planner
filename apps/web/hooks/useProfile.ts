"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ChangeEmailInput,
  ChangePasswordInput,
  DeleteAccountInput,
  UpdateProfileInput,
} from "shared";
import * as api from "@/lib/api-client";
import type { CurrentUser } from "@/lib/types";
import { CURRENT_USER_KEY } from "./useAuth";
import { NOTIFICATIONS_KEY } from "./useNotifications";

const PREFERENCE_KEYS = [
  "householdType",
  "householdSize",
  "weekStartsOn",
  "hiddenMealTypes",
  "disabledNotifications",
] as const;

function useSetCurrentUser() {
  const queryClient = useQueryClient();
  return (user: CurrentUser) => queryClient.setQueryData(CURRENT_USER_KEY, user);
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setCurrentUser = useSetCurrentUser();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => api.updateProfile(input),
    onSuccess: (user, input) => {
      setCurrentUser(user);
      if (PREFERENCE_KEYS.some((key) => key in input)) {
        queryClient.invalidateQueries({ queryKey: ["planning"] });
        queryClient.invalidateQueries({ queryKey: ["shopping-list"] });
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      }
    },
  });
}

export function useUploadAvatar() {
  const setCurrentUser = useSetCurrentUser();
  return useMutation({ mutationFn: (image: Blob) => api.uploadAvatar(image), onSuccess: setCurrentUser });
}

export function useDeleteAvatar() {
  const setCurrentUser = useSetCurrentUser();
  return useMutation({ mutationFn: api.deleteAvatar, onSuccess: setCurrentUser });
}

export function useChangeEmail() {
  const setCurrentUser = useSetCurrentUser();
  return useMutation({
    mutationFn: (input: ChangeEmailInput) => api.changeEmail(input),
    onSuccess: setCurrentUser,
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: (input: ChangePasswordInput) => api.changePassword(input) });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: DeleteAccountInput) => api.deleteAccount(input),
    onSuccess: () => queryClient.clear(),
  });
}
