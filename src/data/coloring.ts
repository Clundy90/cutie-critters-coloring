/** Coloring pages, palettes, and tool choices shown in the UI. */
import type { FrameType, ScenePage, ShapeType, StickerType } from "../types";

export const palette = [
  { name: "Blush", value: "#F6A9C4", group: "Pastels" },
  { name: "Butter", value: "#F8D878", group: "Pastels" },
  { name: "Mint", value: "#9DDFC2", group: "Pastels" },
  { name: "Baby blue", value: "#9FD5F5", group: "Pastels" },
  { name: "Lavender", value: "#B7A6E8", group: "Pastels" },
  { name: "Peach", value: "#F7C2A3", group: "Pastels" },
  { name: "Lilac", value: "#D6B9EE", group: "Pastels" },
  { name: "Seafoam", value: "#B9E4DB", group: "Pastels" },
  { name: "Coral", value: "#F2756A", group: "Brights" },
  { name: "Hot pink", value: "#EE5D9B", group: "Brights" },
  { name: "Teal", value: "#28A9A1", group: "Brights" },
  { name: "Ocean", value: "#4186C7", group: "Brights" },
  { name: "Lime", value: "#8BCB55", group: "Brights" },
  { name: "Tangerine", value: "#F28C52", group: "Brights" },
  { name: "Gold", value: "#E8AF32", group: "Brights" },
  { name: "Grape", value: "#6952A3", group: "Brights" },
  { name: "Cream", value: "#FFF2D7", group: "Neutrals" },
  { name: "Warm beige", value: "#DFC19F", group: "Neutrals" },
  { name: "Caramel fur", value: "#C68A5B", group: "Neutrals" },
  { name: "Cocoa", value: "#8B5E4A", group: "Neutrals" },
  { name: "Espresso", value: "#55413D", group: "Neutrals" },
  { name: "Cloud gray", value: "#B8B4BE", group: "Neutrals" },
  { name: "Charcoal", value: "#5C5862", group: "Neutrals" },
  { name: "Snow", value: "#FFFDF9", group: "Neutrals" },
  {
    name: "Magic glitter",
    value: "url(#magic-glitter)",
    paint: "#E583C1",
    swatch:
      "radial-gradient(circle at 25% 23%, #fff 0 3px, transparent 4px), radial-gradient(circle at 73% 70%, #c4b2f2 0 5px, transparent 6px), #f5b7d7",
    group: "Magic",
  },
  {
    name: "Pastel party",
    value: "url(#pastel-party)",
    paint: "#9FD5F5",
    swatch:
      "repeating-linear-gradient(65deg, #f8c3d8 0 10px, #bfe7f7 10px 20px, #c8e8c9 20px 30px)",
    group: "Magic",
  },
  {
    name: "Polka dots",
    value: "url(#polka-dots)",
    paint: "#F58EBB",
    swatch: "radial-gradient(circle, #fff 0 4px, transparent 5px), #f58ebb",
    group: "Magic",
  },
  {
    name: "Rainbow ombré",
    value: "url(#rainbow-ombre)",
    paint: "#F28C9B",
    swatch:
      "linear-gradient(135deg, #f7a9c4, #f8d878, #9ddfc2, #9fd5f5, #b7a6e8)",
    group: "Magic",
  },
  {
    name: "Starry night",
    value: "url(#starry-night)",
    paint: "#384A8C",
    swatch:
      "radial-gradient(circle at 25% 25%, #ffe98a 0 2px, transparent 3px), radial-gradient(circle at 70% 65%, #fff 0 2px, transparent 3px), #384a8c",
    group: "Magic",
  },
];

export const paletteGroups = ["Pastels", "Brights", "Neutrals", "Magic"];

const publicPage = (title: string, filename: string): ScenePage => ({
  title,
  short: title,
  aria: title,
  tint: "#fffdf9",
  image: `${import.meta.env.BASE_URL}coloring%20book%20pages/${encodeURI(filename)}`,
});

// Add new SVG artwork here with its title and public asset filename.
export const pages: ScenePage[] = [
  publicPage("Coloring Page 1", "Generated Image December 02, 2026 - 8_31AM.svg"),
  publicPage("Coloring Page 2", "Generated Image December 02, 2026 - 8_33AM.svg"),
  publicPage("Coloring Page 3", "Generated Image December 02, 2026 - 8_34AM.svg"),
  publicPage("Coloring Page 4", "Generated Image December 02, 2026 - 8_38AM.svg"),
  publicPage("Coloring Page 5", "path1.svg"),
];

export const stickers: { id: StickerType; label: string }[] = [
  { id: "star", label: "Star" },
  { id: "heart", label: "Heart" },
  { id: "bow", label: "Bow" },
  { id: "crown", label: "Crown" },
  { id: "sparkle", label: "Sparkle" },
  { id: "flower", label: "Flower" },
  { id: "paw", label: "Paw print" },
  { id: "face", label: "Cute face" },
  { id: "poop", label: "Poop" },
];

export const shapes: { id: ShapeType; label: string }[] = [
  { id: "circle", label: "Circle" },
  { id: "star", label: "Star" },
  { id: "heart", label: "Heart" },
  { id: "triangle", label: "Triangle" },
  { id: "square", label: "Square" },
  { id: "cloud", label: "Cloud" },
];

export const frames: { id: FrameType; label: string }[] = [
  { id: "plain", label: "Plain" },
  { id: "scalloped", label: "Scalloped Pastel" },
  { id: "polka", label: "Polka Dot" },
  { id: "starry", label: "Starry Gold" },
];
