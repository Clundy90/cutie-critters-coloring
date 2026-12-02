/** Validates and persists user-created pages and gallery artwork in local storage. */
import type { CustomPage, GalleryItem } from "../types";

// Keep saved custom pages and gallery entries under distinct, version-stable keys.
export const CUSTOM_PAGES_KEY = "cutie-color-custom-pages";
export const GALLERY_KEY = "cutie-color-gallery";
const MAX_STORAGE_PAYLOAD = 4_500_000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Parse only supported, size-bounded user pages from local storage.
export const loadCustomPages = (): CustomPage[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_PAGES_KEY) || "[]";
    if (raw.length > MAX_STORAGE_PAYLOAD) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 30).flatMap((value): CustomPage[] => {
      if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.title !== "string"
      )
        return [];
      const title = value.title.slice(0, 32);
      if (
        value.type === "freehand" &&
        typeof value.image === "string" &&
        value.image.startsWith("data:image/png;base64,") &&
        value.image.length <= MAX_STORAGE_PAYLOAD
      ) {
        return [{ id: value.id, title, type: "freehand", image: value.image }];
      }
      if (
        value.type === "pixel" &&
        (value.gridSize === 16 || value.gridSize === 24) &&
        Array.isArray(value.pixels)
      ) {
        const limit = value.gridSize * value.gridSize;
        const pixels = [
          ...new Set(
            value.pixels.filter(
              (pixel): pixel is number =>
                Number.isInteger(pixel) && pixel >= 0 && pixel < limit,
            ),
          ),
        ];
        return [
          {
            id: value.id,
            title,
            type: "pixel",
            gridSize: value.gridSize,
            pixels,
          },
        ];
      }
      return [];
    });
  } catch {
    return [];
  }
};

export const loadGalleryItems = (): GalleryItem[] => {
  try {
    const raw = localStorage.getItem(GALLERY_KEY) || "[]";
    if (raw.length > MAX_STORAGE_PAYLOAD) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    let totalSize = 0;
    return parsed.slice(0, 12).flatMap((value): GalleryItem[] => {
      if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.title !== "string" ||
        typeof value.image !== "string" ||
        typeof value.createdAt !== "string"
      )
        return [];
      if (
        !value.image.startsWith("data:image/png;base64,") ||
        Number.isNaN(Date.parse(value.createdAt))
      )
        return [];
      totalSize += value.image.length;
      if (totalSize > MAX_STORAGE_PAYLOAD) return [];
      return [
        {
          id: value.id,
          title: value.title.slice(0, 64),
          image: value.image,
          createdAt: value.createdAt,
        },
      ];
    });
  } catch {
    return [];
  }
};

export const safelyStore = (key: string, value: unknown) => {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length > MAX_STORAGE_PAYLOAD) return false;
    localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
};
