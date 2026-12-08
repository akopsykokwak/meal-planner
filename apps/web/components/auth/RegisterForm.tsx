"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PASSWORD_MIN_LENGTH, registerSchema, type RegisterInput } from "shared";
import { useRegister } from "@/hooks/useAuth";
import { ApiError } from "@/lib/api-client";
import { AuthField } from "./AuthField";

export function RegisterForm() {
  const router = useRouter();
  const registerUser = useRegister();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: "", email: "", password: "", passwordConfirmation: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: RegisterInput) {
    setSubmitError(null);
    try {
      await registerUser.mutateAsync(values);
      router.replace("/");
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : "Inscription impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-ink">Créer un compte</h1>
      {submitError && (
        <p role="alert" className="rounded-card bg-tag-festif/10 px-4 py-3 text-sm text-tag-festif">
          {submitError}
        </p>
      )}
      <AuthField
        label="Pseudo"
        autoComplete="nickname"
        error={errors.displayName?.message}
        {...form.register("displayName")}
      />
      <AuthField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...form.register("email")}
      />
      <AuthField
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        aria-describedby="password-hint"
        error={errors.password?.message}
        {...form.register("password")}
      />
      <p id="password-hint" className="-mt-2 text-xs text-muted">
        Au moins {PASSWORD_MIN_LENGTH} caractères.
      </p>
      <AuthField
        label="Confirmer le mot de passe"
        type="password"
        autoComplete="new-password"
        error={errors.passwordConfirmation?.message}
        {...form.register("passwordConfirmation")}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50"
      >
        {isSubmitting ? "Création…" : "Créer mon compte"}
      </button>
      <p className="text-center text-sm text-muted">
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-medium text-ink underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
