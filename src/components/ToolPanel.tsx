/** Renders the tool panel from the shared coloring controller. */
import type { ColoringAppController } from "../hooks/useColoringApp";
import { Icon, ShapeIcon, StickerIcon } from "./Icons";
import {
  palette,
  paletteGroups,
  pages,
  regions,
  sceneElementIds,
  shapes,
  splitPath,
  stickers,
} from "../data/coloring";

export default function ToolPanel({ app }: { app: ColoringAppController }) {
  const {
    mode,
    pageIndex,
    selectedColor,
    setSelectedColor,
    customColor,
    setCustomColor,
    selectedSticker,
    setSelectedSticker,
    stickerSize,
    setStickerSize,
    drawTool,
    setDrawTool,
    selectedShape,
    setSelectedShape,
    shapeFilled,
    setShapeFilled,
    customPages,
    setDeleteConfirm,
    message,
    brushSize,
    setBrushSize,
    activeColor,
    switchMode,
    undo,
    clearAll,
    showHint,
    openMaker,
    changePage,
  } = app;

  return (
    <aside className="tool-panel">
      {/* Select a tool and switch between built-in and custom coloring pages. */}
      <div>
        <p className="eyebrow">Choose a mode</p>
        <div className="mode-grid">
          <button
            className={mode === "numbers" ? "active" : ""}
            onClick={() => {
              switchMode("numbers");
              if (selectedColor > 5) setSelectedColor(0);
            }}
          >
            <Icon name="sparkle" />
            <span>
              Color by
              <br />
              number
            </span>
          </button>
          <button
            className={mode === "paint" ? "active" : ""}
            onClick={() => switchMode("paint")}
          >
            <Icon name="brush" />
            <span>
              Free
              <br />
              color
            </span>
          </button>
          <button
            className={mode === "draw" ? "active" : ""}
            onClick={() => switchMode("draw")}
          >
            <Icon name="pencil" />
            <span>
              Draw &<br />
              doodle
            </span>
          </button>
          <button
            className={mode === "stickers" ? "active" : ""}
            onClick={() => switchMode("stickers")}
          >
            <Icon name="sparkle" />
            <span>
              Add
              <br />
              stickers
            </span>
          </button>
          <button
            className={
              mode === "make" ? "active make-page-mode" : "make-page-mode"
            }
            onClick={openMaker}
          >
            <Icon name="pencil" />
            <span>
              Make a<br />
              page
            </span>
          </button>
          <button
            className={
              mode === "delete" ? "active utility-mode" : "utility-mode"
            }
            onClick={() => {
              switchMode("delete");
              setDeleteConfirm(false);
            }}
          >
            <Icon name="trash" />
            <span>
              Delete
              <br />
              pages
            </span>
          </button>
          <button
            className={
              mode === "gallery" ? "active utility-mode" : "utility-mode"
            }
            onClick={() => switchMode("gallery")}
          >
            <Icon name="gallery" />
            <span>
              My
              <br />
              gallery
            </span>
          </button>
        </div>
      </div>

      <div className="page-picker">
        <div className="section-heading">
          <p className="eyebrow">Coloring pages</p>
          <span>
            {pageIndex + 1} of {pages.length + customPages.length}
          </span>
        </div>
        <div className="page-grid">
          {pages.map((page, index) => (
            <button
              key={page.short}
              className={index === pageIndex ? "active" : ""}
              onClick={() => changePage(index)}
              aria-label={`Open ${page.title}`}
            >
              <svg
                className="page-preview"
                viewBox="0 0 520 520"
                aria-hidden="true"
              >
                <rect width="520" height="520" rx="40" fill={page.tint} />
                {regions.map((region) =>
                  splitPath(page.paths[region.id]).map(
                    (path, pathIndex) => (
                      <path
                        key={`${region.id}-${pathIndex}`}
                        id={`preview-${index}-${sceneElementIds[index][region.id]}-${pathIndex}`}
                        d={path}
                        fill="#fff"
                        stroke="#62586a"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ),
                  ),
                )}
                {splitPath(page.face).map((path, pathIndex) => (
                  <path
                    key={`face-${pathIndex}`}
                    d={path}
                    fill="none"
                    stroke="#62586a"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                ))}
              </svg>
              <span>{page.short}</span>
            </button>
          ))}
          {customPages.map((page, customIndex) => {
            const index = pages.length + customIndex;
            return (
              <div
                key={page.id}
                className={`custom-page-card ${index === pageIndex ? "active" : ""}`}
              >
                <button
                  className="page-open"
                  onClick={() => changePage(index)}
                  aria-label={`Open ${page.title}`}
                >
                  {page.type === "freehand" ? (
                    <img
                      className="page-preview custom-preview"
                      src={page.image}
                      alt=""
                    />
                  ) : (
                    <svg
                      className="page-preview custom-preview"
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                    >
                      <rect width="100" height="100" fill="#fff" />
                      {(page.pixels || []).map((pixel) => {
                        const size = page.gridSize || 16;
                        const cell = 100 / size;
                        return (
                          <rect
                            key={pixel}
                            x={(pixel % size) * cell}
                            y={Math.floor(pixel / size) * cell}
                            width={cell}
                            height={cell}
                            fill="#3d3544"
                          />
                        );
                      })}
                    </svg>
                  )}
                  <span>{page.title}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Color choices are shared by fill, drawing, and sticker tools. */}
      <div className="palette-section">
        <div className="section-heading">
          <p className="eyebrow">Color palette</p>
          <span>{activeColor.name}</span>
        </div>
        <div className="palette-groups">
          {paletteGroups.map((group) => {
            const colors = palette
              .map((color, index) => ({ ...color, index }))
              .filter((color) => color.group === group);
            return (
              <div className="palette-group" key={group}>
                <span className="palette-label">{group}</span>
                <div className="palette">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      aria-label={color.name}
                      className={
                        selectedColor === color.index ? "selected" : ""
                      }
                      style={{ background: color.swatch || color.value }}
                      onClick={() => {
                        if (mode === "numbers" && color.index > 5)
                          switchMode("paint");
                        setSelectedColor(color.index);
                      }}
                    >
                      {mode === "numbers" && color.index < 6 && (
                        <span>{color.index + 1}</span>
                      )}
                      {mode !== "numbers" &&
                        selectedColor === color.index && (
                          <Icon name="check" size={17} />
                        )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <label
          className={`custom-color ${selectedColor === palette.length ? "selected" : ""}`}
        >
          <span className="rainbow-wheel" />
          <span>
            <strong>Custom Color</strong>
            <small>Pick any shade</small>
          </span>
          <input
            type="color"
            aria-label="Choose a custom color"
            value={customColor}
            onChange={(event) => {
              setCustomColor(event.target.value);
              setSelectedColor(palette.length);
              if (mode === "numbers") switchMode("paint");
            }}
          />
        </label>
      </div>

      {/* Show settings only for the active drawing mode. */}
      {mode === "draw" && (
        <div className="draw-tools">
          <div className="draw-tool-toggle">
            <button
              className={drawTool === "brush" ? "active" : ""}
              onClick={() => setDrawTool("brush")}
            >
              <Icon name="pencil" size={16} /> Brush
            </button>
            <button
              className={drawTool === "shape" ? "active" : ""}
              onClick={() => setDrawTool("shape")}
            >
              <Icon name="sparkle" size={16} /> Shape stamps
            </button>
          </div>
          <div className="brush-control">
            <div className="section-heading">
              <p className="eyebrow">
                {drawTool === "brush" ? "Brush size" : "Shape size"}
              </p>
              <span>{brushSize}px</span>
            </div>
            <input
              aria-label={
                drawTool === "brush" ? "Brush size" : "Shape size"
              }
              type="range"
              min="4"
              max="30"
              value={brushSize}
              onChange={(event) => setBrushSize(Number(event.target.value))}
            />
          </div>
          {drawTool === "shape" && (
            <>
              <div className="shape-grid">
                {shapes.map((shape) => (
                  <button
                    key={shape.id}
                    className={selectedShape === shape.id ? "active" : ""}
                    onClick={() => setSelectedShape(shape.id)}
                    aria-label={shape.label}
                    title={shape.label}
                  >
                    <ShapeIcon type={shape.id} />
                  </button>
                ))}
              </div>
              <div className="shape-style-toggle">
                <button
                  className={shapeFilled ? "active" : ""}
                  onClick={() => setShapeFilled(true)}
                >
                  Filled
                </button>
                <button
                  className={!shapeFilled ? "active" : ""}
                  onClick={() => setShapeFilled(false)}
                >
                  Outline
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === "stickers" && (
        <div className="sticker-panel">
          <div className="section-heading">
            <p className="eyebrow">Choose a sticker</p>
            <span>Tap the picture to stamp</span>
          </div>
          <div className="sticker-grid">
            {stickers.map((sticker) => (
              <button
                key={sticker.id}
                className={selectedSticker === sticker.id ? "active" : ""}
                onClick={() => setSelectedSticker(sticker.id)}
                aria-label={sticker.label}
                title={sticker.label}
              >
                <StickerIcon type={sticker.id} />
              </button>
            ))}
          </div>
          <div className="size-toggle" aria-label="Sticker size">
            {(["small", "medium", "large"] as const).map((size) => (
              <button
                key={size}
                className={stickerSize === size ? "active" : ""}
                onClick={() => setStickerSize(size)}
              >
                {size[0].toUpperCase() + size.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Keep feedback and reversible actions close to the active tools. */}
      <div className="helper-card">
        <div className="helper-cat">◕ᴗ◕</div>
        <div>
          <strong>
            {mode === "stickers"
              ? "Sticker studio!"
              : mode === "draw"
                ? "Doodle time!"
                : mode === "paint"
                  ? "Your rules!"
                  : "You’ve got this!"}
          </strong>
          <p>{message}</p>
        </div>
      </div>

      {mode === "numbers" && (
        <button className="hint-button" onClick={showHint}>
          <Icon name="sparkle" size={17} /> Hint: show number{" "}
          {selectedColor + 1}
        </button>
      )}

      <div className="edit-actions">
        <button onClick={undo}>
          <Icon name="undo" size={18} /> Undo
        </button>
        <button onClick={clearAll}>
          <Icon name="trash" size={18} /> Start over
        </button>
      </div>
    </aside>
  );
}
