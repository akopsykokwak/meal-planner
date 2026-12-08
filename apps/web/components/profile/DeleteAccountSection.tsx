"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { deleteAccountSchema, type DeleteAccountInput } from "shared";
import { AuthField } from "@/components/auth/AuthField";
import { useDeleteAccount } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import { FormFeedback } from "./FormFeedback";

export function DeleteAccountSection() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const deleteAccount = useDeleteAccount();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<DeleteAccountInput>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { currentPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  function open() {
    setError(null);
    form.reset({ currentPassword: "" });
    dialog.current?.showModal();
  }

  async function onSubmit(values: DeleteAccountInput) {
    setError(null);
    try {
      await deleteAccount.mutateAsync(values);
      dialog.current?.close();
      router.replace("/connexion");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Suppression impossible.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="max-w-prose text-sm text-muted">
        La suppression est définitive : vos recettes, tags, planning, liste de courses et photos
        seront effacés.
      </p>
      <button
        type="button"
        onClick={open}
        className="self-start rounded-pill bg-tag-festif px-5 py-2.5 text-sm font-semibold text-white"
      >
        Supprimer mon compte
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="rounded-card bg-card p-6 shadow-card backdrop:bg-ink/40"
      >
        <form
          onSubmit={(event) => form.handleSubmit(onSubmit)(event)}
          noValidate
          className="flex max-w-sm flex-col gap-4"
        >
          <h2 id={titleId} className="text-lg font-semibold text-ink">
            Supprimer définitivement le compte ?
          </h2>
          <p className="text-sm text-muted">
            Cette action est irréversible. Saisissez votre mot de passe pour confirmer.
          </p>
          <FormFeedback error={error} success={null} />
          <AuthField
            label="Mot de passe actuel"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...form.register("currentPassword")}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="rounded-pill border border-border-subtle px-4 py-2 text-sm font-medium text-ink"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-pill bg-tag-festif px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isSubmitting ? "Suppression…" : "Supprimer définitivement"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
