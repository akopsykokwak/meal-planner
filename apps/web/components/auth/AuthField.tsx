import type { InputHTMLAttributes } from "react";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function AuthField({ label, error, ...inputProps }: AuthFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-ink">{label}</span>
      <input
        {...inputProps}
        aria-invalid={Boolean(error)}
        className="rounded-card border border-border-subtle bg-card px-3 py-2"
      />
      {error && <span className="text-xs text-tag-festif">{error}</span>}
    </label>
  );
}
