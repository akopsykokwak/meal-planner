import { assetUrl } from "@/lib/api-client";
import { AVATAR_COLOR_CLASSES } from "@/lib/avatar-colors";
import type { CurrentUser } from "@/lib/types";

const SIZE_CLASSES = {
  sm: "h-9 w-9 text-base",
  md: "h-12 w-12 text-xl",
  lg: "h-24 w-24 text-4xl",
} as const;

export function initialsOf(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0]![0], words[1]![0]] : [...(words[0] ?? "?")].slice(0, 2);
  return letters.join("").toUpperCase();
}

type AvatarProps = {
  user: Pick<CurrentUser, "displayName" | "avatar">;
  size?: keyof typeof SIZE_CLASSES;
};

export function Avatar({ user, size = "md" }: AvatarProps) {
  const base = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${SIZE_CLASSES[size]}`;
  const label = `Avatar de ${user.displayName}`;
  const photo = assetUrl(user.avatar.url);

  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- image servie par l'API externe
    return <img src={photo} alt={label} className={`${base} object-cover`} />;
  }

  if (user.avatar.emoji) {
    const color = user.avatar.color ? AVATAR_COLOR_CLASSES[user.avatar.color] : "bg-sidebar";
    return (
      <span role="img" aria-label={label} className={`${base} ${color}`}>
        {user.avatar.emoji}
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      className={`${base} bg-accent font-semibold text-accent-foreground ${size === "sm" ? "text-sm" : ""}`}
    >
      {initialsOf(user.displayName)}
    </span>
  );
}
