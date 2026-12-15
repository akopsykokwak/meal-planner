"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { createRecipeSchema, MEAL_TYPES, MEAL_TYPE_LABELS, type CreateRecipeFormValues, type CreateRecipeInput } from "shared";
import { ApiError, assetUrl, uploadPhoto } from "@/lib/api-client";
import { useCreateRecipe, useUpdateRecipe } from "@/hooks/useRecipes";
import { usePreferences } from "@/hooks/usePreferences";
import { useTags } from "@/hooks/useTags";
import type { Recipe } from "@/lib/types";
import { SectionCard } from "@/components/ui/SectionCard";
import { EmojiPicker } from "./EmojiPicker";
import { TagPicker } from "./TagPicker";

type RecipeFormProps = { mode: "create" } | { mode: "edit"; recipe: Recipe };

function toDefaultValues(props: RecipeFormProps, householdSize: number): CreateRecipeFormValues {
  if (props.mode === "edit") {
    const { recipe } = props;
    return {
      name: recipe.name,
      emoji: recipe.emoji,
      photoUrl: recipe.photoUrl ?? undefined,
      prepMinutes: recipe.prepMinutes ?? undefined,
      cookMinutes: recipe.cookMinutes ?? undefined,
      servings: recipe.servings ?? undefined,
      mealType: recipe.mealType,
      tagIds: recipe.tags.map((tag) => tag.id),
      ingredients: recipe.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
      steps: recipe.steps.map(({ text }) => ({ text })),
    };
  }
  return {
    name: "",
    emoji: "",
    mealType: "BREAKFAST",
    servings: householdSize,
    tagIds: [],
    ingredients: [{ name: "", quantity: 1, unit: "" }],
    steps: [{ text: "" }],
  };
}

export function RecipeForm(props: RecipeFormProps) {
  const router = useRouter();
  const { data: tags = [] } = useTags();
  const { householdSize } = usePreferences();
  const createRecipe = useCreateRecipe();
  const updateRecipe = useUpdateRecipe(props.mode === "edit" ? props.recipe.id : "");
  const [photoUploading, setPhotoUploading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<CreateRecipeFormValues, unknown, CreateRecipeInput>({
    resolver: zodResolver(createRecipeSchema),
    defaultValues: toDefaultValues(props, householdSize),
  });

  const ingredientsArray = useFieldArray({ control: form.control, name: "ingredients" });
  const stepsArray = useFieldArray({ control: form.control, name: "steps" });

  const photoUrl = form.watch("photoUrl");
  const emoji = form.watch("emoji");
  const isSubmitting = createRecipe.isPending || updateRecipe.isPending;

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    setSubmitError(null);
    try {
      const { url } = await uploadPhoto(file);
      form.setValue("photoUrl", url, { shouldDirty: true });
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : "Échec de l'envoi de la photo.");
    } finally {
      setPhotoUploading(false);
      event.target.value = "";
    }
  }

  async function onSubmit(values: CreateRecipeInput) {
    setSubmitError(null);
    try {
      const recipe =
        props.mode === "edit"
          ? await updateRecipe.mutateAsync(values)
          : await createRecipe.mutateAsync(values);
      router.push(`/recettes/${recipe.id}`);
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : "Une erreur est survenue.");
    }
  }

  function numberField(name: "prepMinutes" | "cookMinutes" | "servings", label: string, min = 0) {
    const value = form.watch(name);
    return (
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <input
          type="number"
          min={min}
          value={value ?? ""}
          onChange={(event) =>
            form.setValue(name, event.target.value === "" ? undefined : Number(event.target.value), {
              shouldValidate: true,
            })
          }
          className="rounded-card border border-border-subtle px-3 py-2"
        />
      </label>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex max-w-2xl flex-col gap-6">
      {submitError && (
        <p role="alert" className="rounded-card bg-tag-festif/10 px-4 py-3 text-sm text-tag-festif">
          {submitError}
        </p>
      )}

      <SectionCard title="Informations">
        <div className="flex flex-wrap gap-6">
          <label className="flex flex-1 min-w-[200px] flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Nom de la recette</span>
            <input
              {...form.register("name")}
              aria-invalid={Boolean(form.formState.errors.name)}
              className="rounded-card border border-border-subtle px-3 py-2"
            />
            {form.formState.errors.name && (
              <span className="text-xs text-tag-festif">{form.formState.errors.name.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Type de repas</span>
            <select
              {...form.register("mealType")}
              className="rounded-card border border-border-subtle px-3 py-2"
            >
              {MEAL_TYPES.map((mt) => (
                <option key={mt} value={mt}>
                  {MEAL_TYPE_LABELS[mt]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-ink">Emoji</span>
          <EmojiPicker value={emoji} onChange={(value) => form.setValue("emoji", value, { shouldValidate: true })} />
          {form.formState.errors.emoji && (
            <span className="text-xs text-tag-festif">{form.formState.errors.emoji.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-ink">Photo (optionnelle)</span>
          <div className="flex items-center gap-3">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu d'une photo hébergée par l'API locale
              <img src={assetUrl(photoUrl) ?? undefined} alt="" className="h-16 w-16 rounded-card object-cover" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} />
            {photoUploading && <span className="text-xs text-muted">Envoi…</span>}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Temps, portions et tags">

        <div className="flex flex-wrap gap-6">
          {numberField("prepMinutes", "Préparation (min)")}
          {numberField("cookMinutes", "Cuisson (min)")}
          {numberField("servings", "Portions", 1)}
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-ink">Tags</span>
          <TagPicker
            tags={tags}
            selectedIds={form.watch("tagIds") ?? []}
            onChange={(ids) => form.setValue("tagIds", ids, { shouldDirty: true })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Ingrédients">
          {ingredientsArray.fields.map((field, index) => (
            <div key={field.id} className="flex flex-wrap items-start gap-2">
              <input
                {...form.register(`ingredients.${index}.name`)}
                placeholder="Nom"
                aria-label={`Nom de l'ingrédient ${index + 1}`}
                className="min-w-[140px] flex-1 rounded-card border border-border-subtle px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="any"
                {...form.register(`ingredients.${index}.quantity`, { valueAsNumber: true })}
                placeholder="Quantité"
                aria-label={`Quantité de l'ingrédient ${index + 1}`}
                className="w-24 rounded-card border border-border-subtle px-3 py-2 text-sm"
              />
              <input
                {...form.register(`ingredients.${index}.unit`)}
                placeholder="Unité"
                aria-label={`Unité de l'ingrédient ${index + 1}`}
                className="w-28 rounded-card border border-border-subtle px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => ingredientsArray.remove(index)}
                disabled={ingredientsArray.fields.length === 1}
                aria-label={`Supprimer l'ingrédient ${index + 1}`}
                className="rounded-card px-2 py-2 text-sm text-muted hover:text-tag-festif disabled:opacity-30"
              >
                ✕
              </button>
            </div>
          ))}
          {form.formState.errors.ingredients?.message && (
            <p className="text-xs text-tag-festif">{form.formState.errors.ingredients.message}</p>
          )}
          <button
            type="button"
            onClick={() => ingredientsArray.append({ name: "", quantity: 1, unit: "" })}
            className="self-start rounded-pill border border-border-subtle px-3 py-1.5 text-sm font-medium text-ink hover:bg-cream"
          >
            + Ajouter un ingrédient
          </button>
      </SectionCard>

      <SectionCard title="Étapes de préparation">
          {stepsArray.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <span className="mt-2 text-sm font-semibold text-muted">{index + 1}.</span>
              <textarea
                {...form.register(`steps.${index}.text`)}
                aria-label={`Étape ${index + 1}`}
                rows={2}
                className="flex-1 rounded-card border border-border-subtle px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => stepsArray.remove(index)}
                disabled={stepsArray.fields.length === 1}
                aria-label={`Supprimer l'étape ${index + 1}`}
                className="mt-1 rounded-card px-2 py-2 text-sm text-muted hover:text-tag-festif disabled:opacity-30"
              >
                ✕
              </button>
            </div>
          ))}
          {form.formState.errors.steps?.message && (
            <p className="text-xs text-tag-festif">{form.formState.errors.steps.message}</p>
          )}
          <button
            type="button"
            onClick={() => stepsArray.append({ text: "" })}
            className="self-start rounded-pill border border-border-subtle px-3 py-1.5 text-sm font-medium text-ink hover:bg-cream"
          >
            + Ajouter une étape
          </button>
      </SectionCard>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || photoUploading}
          className="rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50"
        >
          {isSubmitting ? "Enregistrement…" : props.mode === "edit" ? "Enregistrer" : "Créer la recette"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-pill border border-border-subtle px-5 py-2.5 text-sm font-medium text-ink"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
