export const CROP_OUTPUT_SIZE = 256;
export const MAX_ZOOM = 4;

export type CropState = { zoom: number; offsetX: number; offsetY: number };

/**
 * Échelle de base (zoom = 1) : l'image couvre entièrement le carré de recadrage, comme
 * `object-fit: cover`.
 */
export function coverScale(imageWidth: number, imageHeight: number, frame: number): number {
  return frame / Math.min(imageWidth, imageHeight);
}

/**
 * Borne le décalage pour que l'image recouvre toujours tout le carré (pas de bande vide).
 * Les décalages sont exprimés en pixels du carré d'aperçu, depuis le centre.
 */
export function clampCrop(
  state: CropState,
  imageWidth: number,
  imageHeight: number,
  frame: number,
): CropState {
  const zoom = Math.min(Math.max(state.zoom, 1), MAX_ZOOM);
  const scale = coverScale(imageWidth, imageHeight, frame) * zoom;
  const maxX = Math.max(0, (imageWidth * scale - frame) / 2);
  const maxY = Math.max(0, (imageHeight * scale - frame) / 2);
  return {
    zoom,
    offsetX: Math.min(Math.max(state.offsetX, -maxX), maxX),
    offsetY: Math.min(Math.max(state.offsetY, -maxY), maxY),
  };
}

/** Zone source (en pixels de l'image d'origine) correspondant au carré affiché. */
export function sourceRect(state: CropState, imageWidth: number, imageHeight: number, frame: number) {
  const scale = coverScale(imageWidth, imageHeight, frame) * state.zoom;
  const size = frame / scale;
  return {
    x: imageWidth / 2 - state.offsetX / scale - size / 2,
    y: imageHeight / 2 - state.offsetY / scale - size / 2,
    size,
  };
}
