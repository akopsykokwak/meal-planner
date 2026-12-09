"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { changePasswordSchema, PASSWORD_MIN_LENGTH, type ChangePasswordInput } from "shared";
import { AuthField } from "@/components/auth/AuthField";
import { useChangePassword } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import { FormFeedback, PRIMARY_BUTTON_CLASSES } from "./FormFeedback";

const EMPTY: ChangePasswordInput = {
  currentPassword: "",
  newPassword: "",
  newPasswordConfirmation: "",
};

export function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: ChangePasswordInput) {
    setError(null);
    setSuccess(null);
    try {
      await changePassword.mutateAsync(values);
      form.reset(EMPTY);
      setSuccess("Mot de passe modifié. Vos autres appareils ont été déconnectés.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Modification impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex max-w-sm flex-col gap-4">
      <FormFeedback error={error} success={success} />
      <AuthField
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <AuthField
        label="Nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...form.register("newPassword")}
      />
      <p className="-mt-2 text-xs text-muted">Au moins {PASSWORD_MIN_LENGTH} caractères.</p>
      <AuthField
        label="Confirmer le nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        error={errors.newPasswordConfirmation?.message}
        {...form.register("newPasswordConfirmation")}
      />
      <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON_CLASSES}>
        {isSubmitting ? "Enregistrement…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
