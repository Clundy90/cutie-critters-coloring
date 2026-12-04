/** Renders the active SVG or user-created coloring page. */
import type { ColoringAppController } from "../hooks/useColoringApp";

export default function ColoringArtwork({ app }: { app: ColoringAppController }) {
  const { selectedFrame, customPixelFills, activeCustomPage, activePage, colorCustomPixel } =
    app;

  return (
    <svg
      id="coloring-art"
      viewBox="0 0 520 520"
      role="img"
      aria-label={activeCustomPage?.title || activePage.aria}
    >
      <defs>
        <pattern id="magic-glitter" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#f3d9ff" />
          <path d="M7 3L8.5 7.5 13 9 8.5 10.5 7 15 5.5 10.5 1 9 5.5 7.5Z" fill="#b879e8" />
          <circle cx="21" cy="19" r="2" fill="#ffc65c" />
        </pattern>
        <pattern id="pastel-party" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#ffe2ec" />
          <circle cx="6" cy="7" r="3" fill="#9adbd2" />
          <circle cx="18" cy="16" r="4" fill="#d9c1ff" />
          <path d="M3 19l4-3 3 4" fill="none" stroke="#ffc65c" strokeWidth="2" />
        </pattern>
        <pattern id="polka-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#fff3c9" />
          <circle cx="6" cy="6" r="3" fill="#f58a91" />
          <circle cx="17" cy="17" r="3" fill="#73c9bc" />
        </pattern>
        <linearGradient id="rainbow-ombre" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ff9eb6" />
          <stop offset="28%" stopColor="#ffd166" />
          <stop offset="52%" stopColor="#9adbd2" />
          <stop offset="76%" stopColor="#9bb8ff" />
          <stop offset="100%" stopColor="#c99bff" />
        </linearGradient>
        <pattern id="starry-night" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill="#454b91" />
          <path d="M8 3l1.5 4.5L14 9l-4.5 1.5L8 15l-1.5-4.5L2 9l4.5-1.5Z" fill="#ffe27a" />
          <circle cx="23" cy="20" r="2" fill="#fff3c9" />
        </pattern>
      </defs>
      <rect
        width="520"
        height="520"
        rx="24"
        fill={activeCustomPage ? "#FFFDF9" : activePage.tint}
      />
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
                  customPixelFills[activeCustomPage.id]?.[pixel] || "#fff"
                }
                stroke="#3d3544"
                strokeWidth={Math.max(1.5, 32 / size)}
                onClick={() => colorCustomPixel(pixel)}
              />
            );
          })
        )
      ) : (
        <image
          href={activePage.image}
          x="0"
          y="0"
          width="520"
          height="520"
          preserveAspectRatio="xMidYMid meet"
        />
      )}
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
