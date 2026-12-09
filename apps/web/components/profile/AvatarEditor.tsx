"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AVATAR_COLOR_KEYS, type AvatarColorKey } from "shared";
import { EmojiPicker } from "@/components/recipes/EmojiPicker";
import { useDeleteAvatar, useUpdateProfile, useUploadAvatar } from "@/hooks/useProfile";
import { ApiError } from "@/lib/api-client";
import { AVATAR_COLOR_CLASSES, AVATAR_COLOR_LABELS } from "@/lib/avatar-colors";
import type { CurrentUser } from "@/lib/types";
import { Avatar } from "./Avatar";
import { AvatarCropDialog } from "./AvatarCropDialog";

const AVATAR_EMOJIS = [
  "🌿", "🍓", "🥑", "🍋", "🦊", "🐻", "🐼", "🐸", "🐝", "🦉",
  "🌻", "🌸", "🍄", "🧑‍🍳", "😋", "🥨", "🍉", "🫖", "⭐", "🌈",
];

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function AvatarEditor({ user }: { user: CurrentUser }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<{ id: number; file: File } | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emoji, setEmoji] = useState(user.avatar.emoji ?? "🌿");
  const [color, setColor] = useState<AvatarColorKey>(user.avatar.color ?? "sage");
  const [error, setError] = useState<string | null>(null);
  const uploadAvatar = useUploadAvatar();
  const updateProfile = useUpdateProfile();
  const deleteAvatar = useDeleteAvatar();

  const hasAvatar = Boolean(user.avatar.url || user.avatar.emoji);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    setPendingFile({ id: Date.now(), file });
  }

  async function uploadCropped(image: Blob) {
    try {
      await uploadAvatar.mutateAsync(image);
    } catch (cause) {
      throw new Error(errorMessage(cause, "Envoi de l'avatar impossible."));
    }
  }

  async function saveEmoji() {
    setError(null);
    try {
      await updateProfile.mutateAsync({ avatarEmoji: emoji, avatarColor: color });
      setEmojiOpen(false);
    } catch (cause) {
      setError(errorMessage(cause, "Enregistrement de l'avatar impossible."));
    }
  }

  async function removeAvatar() {
    setError(null);
    try {
      await deleteAvatar.mutateAsync();
    } catch (cause) {
      setError(errorMessage(cause, "Suppression de l'avatar impossible."));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar user={emojiOpen ? { ...user, avatar: { url: null, emoji, color } } : user} size="lg" />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-card"
          >
            Choisir une photo
          </button>
          <button
            type="button"
            onClick={() => setEmojiOpen((open) => !open)}
            aria-expanded={emojiOpen}
            className="rounded-pill border border-border-subtle px-4 py-2 text-sm font-medium text-ink"
          >
            Choisir un emoji
          </button>
          {hasAvatar && (
            <button
              type="button"
              onClick={removeAvatar}
              disabled={deleteAvatar.isPending}
              className="rounded-pill px-4 py-2 text-sm font-medium text-muted underline disabled:opacity-50"
            >
              Retirer l&apos;avatar
            </button>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_TYPES}
          onChange={onFileChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
        />
      </div>

      {emojiOpen && (
        <div className="flex flex-col gap-3 rounded-card border border-border-subtle p-4">
          <EmojiPicker
            value={emoji}
            onChange={setEmoji}
            label="Emoji de l'avatar"
            suggestions={AVATAR_EMOJIS}
          />
          <div role="radiogroup" aria-label="Couleur de fond" className="flex flex-wrap gap-2">
            {AVATAR_COLOR_KEYS.map((key) => (
              <button
                type="button"
                key={key}
                role="radio"
                aria-checked={color === key}
                aria-label={AVATAR_COLOR_LABELS[key]}
                onClick={() => setColor(key)}
                className={`h-8 w-8 rounded-full border-2 ${AVATAR_COLOR_CLASSES[key]} ${
                  color === key ? "border-ink" : "border-transparent"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={saveEmoji}
            disabled={updateProfile.isPending || emoji.trim() === ""}
            className="self-start rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50"
          >
            {updateProfile.isPending ? "Enregistrement…" : "Enregistrer l'emoji"}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-tag-festif">
          {error}
        </p>
      )}

      {pendingFile && (
        <AvatarCropDialog
          key={pendingFile.id}
          file={pendingFile.file}
          onCancel={() => setPendingFile(null)}
          onConfirm={uploadCropped}
        />
      )}
    </div>
  );
}
