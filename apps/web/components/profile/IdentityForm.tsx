"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { displayNameSchema } from "shared";
import { AuthField } from "@/components/auth/AuthField";
import { useUpdateProfile } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import type { CurrentUser } from "@/lib/types";
import { FormFeedback, PRIMARY_BUTTON_CLASSES } from "./FormFeedback";

const identitySchema = z.object({ displayName: displayNameSchema });
type IdentityValues = z.infer<typeof identitySchema>;

export function IdentityForm({ user }: { user: CurrentUser }) {
  const updateProfile = useUpdateProfile();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const form = useForm<IdentityValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: { displayName: user.displayName },
  });
  const { errors, isSubmitting, isDirty } = form.formState;

  async function onSubmit(values: IdentityValues) {
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateProfile.mutateAsync(values);
      form.reset({ displayName: updated.displayName });
      setSuccess("Pseudo enregistré.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Enregistrement impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex max-w-sm flex-col gap-4">
      <FormFeedback error={error} success={success} />
      <AuthField
        label="Pseudo"
        autoComplete="nickname"
        error={errors.displayName?.message}
        {...form.register("displayName")}
      />
      <button type="submit" disabled={isSubmitting || !isDirty} className={PRIMARY_BUTTON_CLASSES}>
        {isSubmitting ? "Enregistrement…" : "Enregistrer le pseudo"}
      </button>
    </form>
  );
}
