/** Shared types for coloring tools, saved pages, and artwork metadata. */

export type Mode =
  | "numbers"
  | "paint"
  | "draw"
  | "stickers"
  | "make"
  | "delete"
  | "gallery";
export type Region = { id: string; color: number };
export type StickerType =
  | "star"
  | "heart"
  | "bow"
  | "crown"
  | "sparkle"
  | "flower"
  | "paw"
  | "face"
  | "poop";
export type ShapeType = "circle" | "star" | "heart" | "triangle" | "square" | "cloud";
export type FrameType = "plain" | "scalloped" | "polka" | "starry";
export type CustomPage = {
  id: string;
  title: string;
  type: "freehand" | "pixel";
  image?: string;
  gridSize?: 16 | 24;
  pixels?: number[];
};
export type GalleryItem = {
  id: string;
  title: string;
  image: string;
  createdAt: string;
};

export type ScenePage = {
  title: string;
  short: string;
  aria: string;
  tint: string;
  paths: Record<string, string>;
  numbers: Record<string, [number, number]>;
  face: string;
  details: string;
  extras: string;
};
