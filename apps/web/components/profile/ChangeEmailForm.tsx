"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { changeEmailSchema, type ChangeEmailInput } from "shared";
import { AuthField } from "@/components/auth/AuthField";
import { useChangeEmail } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import type { CurrentUser } from "@/lib/types";
import { FormFeedback, PRIMARY_BUTTON_CLASSES } from "./FormFeedback";

export function ChangeEmailForm({ user }: { user: CurrentUser }) {
  const changeEmail = useChangeEmail();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const form = useForm<ChangeEmailInput>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { email: user.email, currentPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: ChangeEmailInput) {
    setError(null);
    setSuccess(null);
    try {
      const updated = await changeEmail.mutateAsync(values);
      form.reset({ email: updated.email, currentPassword: "" });
      setSuccess("Email mis à jour. Utilisez-le pour vos prochaines connexions.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Modification impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex max-w-sm flex-col gap-4">
      <FormFeedback error={error} success={success} />
      <AuthField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...form.register("email")}
      />
      <AuthField
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON_CLASSES}>
        {isSubmitting ? "Enregistrement…" : "Changer l'email"}
      </button>
    </form>
  );
}
