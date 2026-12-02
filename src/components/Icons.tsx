/** Small SVG controls used throughout the coloring interface. */
import type { ReactNode } from "react";
import type { ShapeType, StickerType } from "../types";

type IconName =
  | "sparkle"
  | "brush"
  | "pencil"
  | "undo"
  | "trash"
  | "download"
  | "check"
  | "gallery";

export const Icon = ({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) => {
  const paths: Record<IconName, ReactNode> = {
    sparkle: (
      <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2zm7 13 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
    ),
    brush: (
      <path d="M14.5 4.5l5 5M3 21c3.5 0 6-1.5 6-5l9.5-9.5a2.12 2.12 0 0 0-3-3L6 13c-3.5 0-5 2.5-5 6 0 1.1.9 2 2 2z" />
    ),
    pencil: (
      <path d="M4 20l4.5-1 10-10a2.12 2.12 0 0 0-3-3l-10 10L4 20zm10-13 3 3M5.5 16l3 3" />
    ),
    undo: <path d="M9 7H4v-5M4 7c3.5-4 9.5-4.5 13.5-.5A8 8 0 0 1 6.2 17.8" />,
    trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6" />,
    download: <path d="M12 3v12m-5-5 5 5 5-5M5 21h14" />,
    check: <path d="M5 12l4 4L19 6" />,
    gallery: <path d="M4 5h16v14H4zM7 15l3-3 3 3 2-2 3 3M8 9h.1" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "sparkle" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

export const StickerIcon = ({ type }: { type: StickerType }) => {
  const shapes: Record<StickerType, ReactNode> = {
    star: (
      <path d="M12 2l3 6 7 .9-5 4.8 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5-4.8L9 8z" />
    ),
    heart: (
      <path d="M12 21S3 16 3 9.5C3 4 10 3 12 7c2-4 9-3 9 2.5C21 16 12 21 12 21z" />
    ),
    bow: (
      <path d="M10 9C5 4 2 6 3 12c1 6 5 5 7 1m4-4c5-5 8-3 7 3-1 6-5 5-7 1M10 9h4v6h-4z" />
    ),
    crown: <path d="M3 18l-1-11 6 5 4-8 4 8 6-5-1 11zM4 21h16" />,
    sparkle: (
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
    ),
    flower: (
      <path d="M12 9c-6-8-10 2-3 3-7 2-1 10 3 3 4 7 10-1 3-3 7-1 3-11-3-3zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" />
    ),
    paw: (
      <>
        <ellipse cx="12" cy="16" rx="6" ry="5" />
        <circle cx="5" cy="9" r="2.5" />
        <circle cx="11" cy="6" r="2.5" />
        <circle cx="18" cy="9" r="2.5" />
      </>
    ),
    face: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 11h.1M16 11h.1M8.5 15c2 2 5 2 7 0" />
      </>
    ),
    poop: (
      <text x="12" y="18" textAnchor="middle" fontSize="18" stroke="none">
        💩
      </text>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {shapes[type]}
    </svg>
  );
};

export const ShapeIcon = ({ type }: { type: ShapeType }) => {
  const shapePaths: Record<ShapeType, ReactNode> = {
    circle: <circle cx="12" cy="12" r="8" />,
    star: (
      <path d="M12 2l3 6 7 .9-5 4.8 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5-4.8L9 8z" />
    ),
    heart: (
      <path d="M12 21S3 16 3 9.5C3 4 10 3 12 7c2-4 9-3 9 2.5C21 16 12 21 12 21z" />
    ),
    triangle: <path d="M12 3l9 17H3z" />,
    square: <rect x="4" y="4" width="16" height="16" rx="2" />,
    cloud: <path d="M5 18c-3 0-4-5-1-7 0-4 5-6 8-3 3-3 8 0 7 4 4 1 3 6 0 6z" />,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {shapePaths[type]}
    </svg>
  );
};
