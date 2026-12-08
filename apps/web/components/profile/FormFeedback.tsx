export function FormFeedback({ error, success }: { error: string | null; success: string | null }) {
  if (error) {
    return (
      <p role="alert" className="rounded-card bg-tag-festif/10 px-4 py-3 text-sm text-tag-festif">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-card bg-tag-sain/10 px-4 py-3 text-sm text-tag-sain">
        {success}
      </p>
    );
  }
  return null;
}

export const PRIMARY_BUTTON_CLASSES =
  "self-start rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50";
