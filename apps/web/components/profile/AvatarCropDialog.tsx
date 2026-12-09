"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { clampCrop, coverScale, CROP_OUTPUT_SIZE, MAX_ZOOM, sourceRect, type CropState } from "./crop";

const FRAME = 240;
const KEYBOARD_STEP = 10;
const ZOOM_STEP = 0.1;

type AvatarCropDialogProps = {
  file: File;
  onCancel: () => void;
  onConfirm: (image: Blob) => Promise<void>;
};

function exportCrop(image: HTMLImageElement, crop: CropState): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = CROP_OUTPUT_SIZE;
  canvas.height = CROP_OUTPUT_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas indisponible."));

  const { x, y, size } = sourceRect(crop, image.naturalWidth, image.naturalHeight, FRAME);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, x, y, size, size, 0, 0, CROP_OUTPUT_SIZE, CROP_OUTPUT_SIZE);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export de l'image impossible."))),
      "image/webp",
      0.9,
    );
  });
}

/** Recadrage carré d'une photo d'avatar : zoom, glisser-déplacer et flèches du clavier. */
export function AvatarCropDialog({ file, onCancel, onConfirm }: AvatarCropDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const titleId = useId();
  const hintId = useId();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<CropState>({ zoom: 1, offsetX: 0, offsetY: 0 });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => setImage(element);
    element.onerror = () => setError("Impossible de lire cette image.");
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function update(next: CropState) {
    if (!image) return;
    setCrop(clampCrop(next, image.naturalWidth, image.naturalHeight, FRAME));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    update({
      ...crop,
      offsetX: crop.offsetX + event.clientX - current.x,
      offsetY: crop.offsetY + event.clientY - current.y,
    });
    drag.current = { ...current, x: event.clientX, y: event.clientY };
  }

  function onPointerUp() {
    drag.current = null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [KEYBOARD_STEP, 0],
      ArrowRight: [-KEYBOARD_STEP, 0],
      ArrowUp: [0, KEYBOARD_STEP],
      ArrowDown: [0, -KEYBOARD_STEP],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      update({ ...crop, offsetX: crop.offsetX + move[0], offsetY: crop.offsetY + move[1] });
    } else if (event.key === "+" || event.key === "-") {
      event.preventDefault();
      update({ ...crop, zoom: crop.zoom + (event.key === "+" ? ZOOM_STEP : -ZOOM_STEP) });
    }
  }

  async function handleConfirm() {
    if (!image) return;
    setSaving(true);
    setError(null);
    try {
      await onConfirm(await exportCrop(image, crop));
      ref.current?.close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Envoi de l'avatar impossible.");
      setSaving(false);
    }
  }

  const scale = image ? coverScale(image.naturalWidth, image.naturalHeight, FRAME) * crop.zoom : 1;
  const width = image ? image.naturalWidth * scale : 0;
  const height = image ? image.naturalHeight * scale : 0;

  return (
    <dialog
      ref={ref}
      onClose={onCancel}
      aria-labelledby={titleId}
      className="rounded-card bg-card p-6 shadow-card backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-lg font-semibold text-ink">
        Recadrer la photo
      </h2>
      <p id={hintId} className="mt-1 max-w-[240px] text-xs text-muted">
        Faites glisser la photo pour la placer. Au clavier : flèches pour déplacer, + et − pour
        zoomer.
      </p>

      <div
        role="application"
        tabIndex={0}
        aria-label="Zone de recadrage"
        aria-describedby={hintId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        style={{ width: FRAME, height: FRAME }}
        className="relative mt-4 cursor-move touch-none overflow-hidden rounded-card bg-cream"
      >
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- aperçu d'un fichier local (object URL)
          <img
            src={image.src}
            alt=""
            draggable={false}
            style={{
              width,
              height,
              left: FRAME / 2 - width / 2 + crop.offsetX,
              top: FRAME / 2 - height / 2 + crop.offsetY,
            }}
            className="pointer-events-none absolute max-w-none select-none"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_999px_rgba(47,62,46,0.45)]"
        />
      </div>

      <label className="mt-4 flex flex-col gap-1 text-sm">
        <span className="font-medium text-ink">Zoom</span>
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={crop.zoom}
          disabled={!image}
          onChange={(event) => update({ ...crop, zoom: Number(event.target.value) })}
        />
      </label>

      {error && (
        <p role="alert" className="mt-3 text-sm text-tag-festif">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="rounded-pill border border-border-subtle px-4 py-2 text-sm font-medium text-ink"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!image || saving}
          className="rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-card disabled:opacity-50"
        >
          {saving ? "Envoi…" : "Utiliser cette photo"}
        </button>
      </div>
    </dialog>
  );
}
