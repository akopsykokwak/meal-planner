"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  FAMILY_SIZE_MAX,
  FAMILY_SIZE_MIN,
  FIXED_HOUSEHOLD_SIZE,
  HOUSEHOLD_TYPES,
  HOUSEHOLD_TYPE_LABELS,
  MEAL_TYPES,
  MEAL_TYPE_LABELS,
  NOTIFICATION_TYPES,
  NOTIFICATION_TYPE_LABELS,
  updateProfileSchema,
  WEEK_STARTS,
  WEEK_START_LABELS,
  type HouseholdType,
  type MealType,
  type NotificationType,
  type UpdateProfileInput,
} from "shared";
import { useUpdateProfile } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import type { CurrentUser } from "@/lib/types";
import { FormFeedback, PRIMARY_BUTTON_CLASSES } from "./FormFeedback";

const HOUSEHOLD_HINTS: Record<HouseholdType, string> = {
  SOLO: "1 personne",
  DUO: "2 personnes",
  FAMILY: `${FAMILY_SIZE_MIN} à ${FAMILY_SIZE_MAX} personnes`,
};

function toValues(user: CurrentUser): UpdateProfileInput {
  return {
    householdType: user.householdType,
    householdSize: user.householdSize,
    weekStartsOn: user.weekStartsOn,
    hiddenMealTypes: user.hiddenMealTypes,
    disabledNotifications: user.disabledNotifications,
  };
}

export function PreferencesForm({ user }: { user: CurrentUser }) {
  const updateProfile = useUpdateProfile();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: toValues(user),
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const householdType = useWatch({ control: form.control, name: "householdType" });
  const hiddenMealTypes = useWatch({ control: form.control, name: "hiddenMealTypes" }) ?? [];
  const disabledNotifications =
    useWatch({ control: form.control, name: "disabledNotifications" }) ?? [];

  function selectHousehold(type: HouseholdType) {
    form.setValue("householdType", type, { shouldDirty: true });
    const fixed = FIXED_HOUSEHOLD_SIZE[type];
    const size = form.getValues("householdSize") ?? FAMILY_SIZE_MIN;
    form.setValue("householdSize", fixed ?? Math.max(size, FAMILY_SIZE_MIN), { shouldDirty: true });
  }

  function toggleMealType(mealType: MealType, visible: boolean) {
    const next = visible
      ? hiddenMealTypes.filter((type) => type !== mealType)
      : [...hiddenMealTypes, mealType];
    form.setValue("hiddenMealTypes", next, { shouldDirty: true, shouldValidate: true });
  }

  function toggleNotification(type: NotificationType, enabled: boolean) {
    const next = enabled
      ? disabledNotifications.filter((disabled) => disabled !== type)
      : [...disabledNotifications, type];
    form.setValue("disabledNotifications", next, { shouldDirty: true, shouldValidate: true });
  }

  async function onSubmit(values: UpdateProfileInput) {
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateProfile.mutateAsync(values);
      form.reset(toValues(updated));
      setSuccess("Préférences enregistrées.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Enregistrement impossible.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <FormFeedback error={error} success={success} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink">Foyer</legend>
        <p className="text-xs text-muted">
          Sert de portions par défaut pour les nouvelles recettes et à proposer un multiplicateur
          au planning.
        </p>
        <div className="flex flex-wrap gap-2">
          {HOUSEHOLD_TYPES.map((type) => (
            <label
              key={type}
              className={`flex cursor-pointer flex-col rounded-card border px-4 py-2 text-sm ${
                householdType === type ? "border-ink bg-accent/20" : "border-border-subtle"
              }`}
            >
              <input
                type="radio"
                name="householdType"
                value={type}
                checked={householdType === type}
                onChange={() => selectHousehold(type)}
                className="sr-only"
              />
              <span className="font-medium text-ink">{HOUSEHOLD_TYPE_LABELS[type]}</span>
              <span className="text-xs text-muted">{HOUSEHOLD_HINTS[type]}</span>
            </label>
          ))}
        </div>
        {householdType === "FAMILY" && (
          <label className="flex max-w-[12rem] flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Nombre de personnes</span>
            <input
              type="number"
              min={FAMILY_SIZE_MIN}
              max={FAMILY_SIZE_MAX}
              {...form.register("householdSize", { valueAsNumber: true })}
              aria-invalid={Boolean(errors.householdSize)}
              className="rounded-card border border-border-subtle px-3 py-2"
            />
          </label>
        )}
        {errors.householdSize && (
          <span className="text-xs text-tag-festif">{errors.householdSize.message}</span>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink">Premier jour de la semaine</legend>
        <div className="flex flex-wrap gap-4">
          {WEEK_STARTS.map((day) => (
            <label key={day} className="flex items-center gap-2 text-sm text-ink">
              <input type="radio" value={day} {...form.register("weekStartsOn")} />
              {WEEK_START_LABELS[day]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink">Repas affichés</legend>
        <p className="text-xs text-muted">
          Un repas masqué disparaît du planning et de la liste de courses ; les repas déjà
          planifiés sont conservés et réapparaissent si vous le réaffichez.
        </p>
        <div className="flex flex-wrap gap-4">
          {MEAL_TYPES.map((mealType) => (
            <label key={mealType} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={!hiddenMealTypes.includes(mealType)}
                onChange={(event) => toggleMealType(mealType, event.target.checked)}
              />
              {MEAL_TYPE_LABELS[mealType]}
            </label>
          ))}
        </div>
        {errors.hiddenMealTypes && (
          <span className="text-xs text-tag-festif">{errors.hiddenMealTypes.message}</span>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink">Notifications</legend>
        <p className="text-xs text-muted">Rappels affichés dans la cloche, en haut de l’écran.</p>
        <div className="flex flex-col gap-2">
          {NOTIFICATION_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={!disabledNotifications.includes(type)}
                onChange={(event) => toggleNotification(type, event.target.checked)}
              />
              {NOTIFICATION_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={isSubmitting || !isDirty} className={PRIMARY_BUTTON_CLASSES}>
        {isSubmitting ? "Enregistrement…" : "Enregistrer les préférences"}
      </button>
    </form>
  );
}
