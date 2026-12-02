/** Renders the active built-in or custom artwork as interactive SVG regions. */
import type { ColoringAppController } from "../hooks/useColoringApp";
import { regions, sceneElementIds, splitPath } from "../data/coloring";

export default function ColoringArtwork({ app }: { app: ColoringAppController }) {
  const {
    mode,
    pageIndex,
    selectedColor,
    selectedFrame,
    customPixelFills,
    fills,
    hintActive,
    activeCustomPage,
    activePage,
    colorRegion,
    colorCustomPixel,
  } = app;

  return (
    <svg
      id="coloring-art"
      viewBox="0 0 520 520"
      role="img"
      aria-label={activeCustomPage?.title || activePage.aria}
    >
      {/* Palette patterns are defined once and referenced by color fills. */}
      <defs>
        <pattern
          id="magic-glitter"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <rect width="28" height="28" fill="#F5B7D7" />
          <path
            d="M7 2l1.5 3.5L12 7 8.5 8.5 7 12 5.5 8.5 2 7l3.5-1.5z"
            fill="#fff"
          />
          <circle cx="21" cy="20" r="4" fill="#C4B2F2" />
        </pattern>
        <pattern
          id="pastel-party"
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(25)"
        >
          <rect width="36" height="36" fill="#BFE7F7" />
          <path d="M0 0h12v36H0z" fill="#F8C3D8" />
          <path d="M24 0h12v36H24z" fill="#C8E8C9" />
        </pattern>
        <pattern
          id="polka-dots"
          width="26"
          height="26"
          patternUnits="userSpaceOnUse"
        >
          <rect width="26" height="26" fill="#F58EBB" />
          <circle cx="7" cy="7" r="4" fill="#FFF8ED" />
          <circle cx="20" cy="20" r="4" fill="#FFF8ED" />
        </pattern>
        <linearGradient
          id="rainbow-ombre"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0" stopColor="#F7A9C4" />
          <stop offset=".25" stopColor="#F8D878" />
          <stop offset=".5" stopColor="#9DDFC2" />
          <stop offset=".75" stopColor="#9FD5F5" />
          <stop offset="1" stopColor="#B7A6E8" />
        </linearGradient>
        <pattern
          id="starry-night"
          width="34"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <rect width="34" height="34" fill="#384A8C" />
          <path
            d="M9 4l1.5 3.5L14 9l-3.5 1.5L9 14l-1.5-3.5L4 9l3.5-1.5z"
            fill="#FFE98A"
          />
          <circle cx="26" cy="24" r="2.5" fill="#FFFDF9" />
        </pattern>
      </defs>
      <rect
        width="520"
        height="520"
        rx="24"
        fill={activeCustomPage ? "#FFFDF9" : activePage.tint}
      />
      {/* Custom pages render saved images/pixels; built-in pages map named regions. */}
      {activeCustomPage ? (
        activeCustomPage.type === "freehand" ? (
          <image
            href={activeCustomPage.image}
            x="0"
            y="0"
            width="520"
            height="520"
            preserveAspectRatio="none"
          />
        ) : (
          (activeCustomPage.pixels || []).map((pixel) => {
            const size = activeCustomPage.gridSize || 16;
            const cell = 464 / size;
            return (
              <rect
                key={pixel}
                id={`${activeCustomPage.id}-pixel-${pixel}`}
                x={28 + (pixel % size) * cell}
                y={28 + Math.floor(pixel / size) * cell}
                width={cell}
                height={cell}
                fill={
                  customPixelFills[activeCustomPage.id]?.[pixel] ||
                  "#fff"
                }
                stroke="#3d3544"
                strokeWidth={Math.max(1.5, 32 / size)}
                onClick={() => colorCustomPixel(pixel)}
              />
            );
          })
        )
      ) : (
        <>
          {regions
            .filter((region) =>
              [
                "sun",
                "cloud-one",
                "cloud-two",
                "grass",
                "tail",
                "tail-tip",
              ].includes(region.id),
            )
            .map((region) =>
              splitPath(activePage.paths[region.id]).map(
                (path, pathIndex) => (
                  <path
                    key={`${region.id}-${pathIndex}`}
                    id={`${sceneElementIds[pageIndex][region.id]}${pathIndex ? `-${pathIndex + 1}` : ""}`}
                    d={path}
                    className={`color-region ${hintActive && region.color === selectedColor && !fills[region.id] ? "hint-target" : ""}`}
                    fill={fills[region.id] || "#fff"}
                    stroke="#5b5361"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    onClick={() => colorRegion(region)}
                  />
                ),
              ),
            )}
          {regions
            .filter((region) =>
              [
                "body",
                "stripe-one",
                "stripe-two",
                "stripe-three",
              ].includes(region.id),
            )
            .map((region) =>
              splitPath(activePage.paths[region.id]).map(
                (path, pathIndex) => (
                  <path
                    key={`${region.id}-${pathIndex}`}
                    id={`${sceneElementIds[pageIndex][region.id]}${pathIndex ? `-${pathIndex + 1}` : ""}`}
                    d={path}
                    className={`color-region ${hintActive && region.color === selectedColor && !fills[region.id] ? "hint-target" : ""}`}
                    fill={fills[region.id] || "#fff"}
                    stroke="#5b5361"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    onClick={() => colorRegion(region)}
                  />
                ),
              ),
            )}
          <g className="face-lines">
            {splitPath(activePage.face).map((path, pathIndex) => (
              <path
                key={pathIndex}
                id={`${activePage.short.toLowerCase()}-face-line-${pathIndex + 1}`}
                d={path}
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
          </g>
          {regions
            .filter((region) =>
              ["cupcake", "wrapper", "cherry"].includes(region.id),
            )
            .map((region) =>
              splitPath(activePage.paths[region.id]).map(
                (path, pathIndex) => (
                  <path
                    key={`${region.id}-${pathIndex}`}
                    id={`${sceneElementIds[pageIndex][region.id]}${pathIndex ? `-${pathIndex + 1}` : ""}`}
                    d={path}
                    className={`color-region ${hintActive && region.color === selectedColor && !fills[region.id] ? "hint-target" : ""}`}
                    fill={fills[region.id] || "#fff"}
                    stroke="#5b5361"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    onClick={() => colorRegion(region)}
                  />
                ),
              ),
            )}
          <g className="detail-lines">
            {splitPath(activePage.details).map(
              (path, pathIndex) => (
                <path
                  key={pathIndex}
                  id={`${activePage.short.toLowerCase()}-detail-line-${pathIndex + 1}`}
                  d={path}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ),
            )}
          </g>
          {mode === "numbers" &&
            regions.map(
              (region) =>
                !fills[region.id] && (
                  <text
                    key={region.id}
                    className="region-number"
                    x={activePage.numbers[region.id][0]}
                    y={activePage.numbers[region.id][1]}
                  >
                    {region.color + 1}
                  </text>
                ),
            )}
          <g className="cute-details">
            {splitPath(activePage.extras).map((path, pathIndex) => (
              <path
                key={pathIndex}
                id={`${activePage.short.toLowerCase()}-decoration-${pathIndex + 1}`}
                d={path}
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
          </g>
        </>
      )}
      {/* Keep the selected frame as a non-interactive overlay above the art. */}
      <g
        id={`artwork-frame-${selectedFrame}`}
        className="artwork-frame"
        pointerEvents="none"
      >
        {selectedFrame === "plain" && (
          <path
            d="M24 12H496Q508 12 508 24V496Q508 508 496 508H24Q12 508 12 496V24Q12 12 24 12Z"
            fill="none"
            stroke="#D8CEDB"
            strokeWidth="12"
          />
        )}
        {selectedFrame === "scalloped" && (
          <>
            <path
              d="M25 14H495Q506 14 506 25V495Q506 506 495 506H25Q14 506 14 495V25Q14 14 25 14Z"
              fill="none"
              stroke="#F7D6E5"
              strokeWidth="22"
            />
            <path
              d="M25 14H495Q506 14 506 25V495Q506 506 495 506H25Q14 506 14 495V25Q14 14 25 14Z"
              fill="none"
              stroke="#B7A6E8"
              strokeWidth="10"
              strokeDasharray="1 17"
              strokeLinecap="round"
            />
          </>
        )}
        {selectedFrame === "polka" && (
          <>
            <path
              d="M25 14H495Q506 14 506 25V495Q506 506 495 506H25Q14 506 14 495V25Q14 14 25 14Z"
              fill="none"
              stroke="#B9E4DB"
              strokeWidth="23"
            />
            <path
              d="M25 14H495Q506 14 506 25V495Q506 506 495 506H25Q14 506 14 495V25Q14 14 25 14Z"
              fill="none"
              stroke="#F2756A"
              strokeWidth="8"
              strokeDasharray="1 20"
              strokeLinecap="round"
            />
          </>
        )}
        {selectedFrame === "starry" && (
          <>
            <path
              d="M25 14H495Q506 14 506 25V495Q506 506 495 506H25Q14 506 14 495V25Q14 14 25 14Z"
              fill="none"
              stroke="#4D4272"
              strokeWidth="25"
            />
            {[
              [45, 18],
              [130, 18],
              [215, 18],
              [300, 18],
              [385, 18],
              [470, 18],
              [502, 85],
              [502, 175],
              [502, 265],
              [502, 355],
              [502, 445],
              [470, 502],
              [380, 502],
              [290, 502],
              [200, 502],
              [110, 502],
              [25, 502],
              [18, 430],
              [18, 340],
              [18, 250],
              [18, 160],
              [18, 70],
            ].map(([x, y], index) => (
              <path
                key={index}
                d="M0-7l2 4 5 .7-3.5 3.4.8 4.9L0 3.7-4.3 6l.8-4.9L-7-2.3-2-3z"
                transform={`translate(${x} ${y})`}
                fill="#F2C14E"
                stroke="#FFF2B3"
                strokeWidth="1.5"
              />
            ))}
          </>
        )}
      </g>
    </svg>
  );
}
