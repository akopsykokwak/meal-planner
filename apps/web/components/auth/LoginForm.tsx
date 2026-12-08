"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginInput } from "shared";
import { useLogin } from "@/hooks/useAuth";
import { ApiError } from "@/lib/api-client";
import { AuthField } from "./AuthField";

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const login = useLogin();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: LoginInput) {
    setSubmitError(null);
    try {
      await login.mutateAsync(values);
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : "Connexion impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-ink">Connexion</h1>
      {submitError && (
        <p role="alert" className="rounded-card bg-tag-festif/10 px-4 py-3 text-sm text-tag-festif">
          {submitError}
        </p>
      )}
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
        autoComplete="current-password"
        error={errors.password?.message}
        {...form.register("password")}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50"
      >
        {isSubmitting ? "Connexion…" : "Se connecter"}
      </button>
      <p className="text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-ink underline">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}
