/** Renders the workspace section from the shared coloring controller. */
import type { CSSProperties } from "react";
import type { ColoringAppController } from "../hooks/useColoringApp";
import ColoringArtwork from "./ColoringArtwork";
import { Icon } from "./Icons";
import { EXPORT_SIZE } from "../lib/constants";
import { frames, pages } from "../data/coloring";

export default function Workspace({ app }: { app: ColoringAppController }) {
  const {
    mode,
    pageIndex,
    selectedFrame,
    setSelectedFrame,
    customPages,
    galleryItems,
    makeType,
    setMakeType,
    pageTitle,
    setPageTitle,
    gridSize,
    setGridSize,
    makePixels,
    setMakePixels,
    makeEraser,
    setMakeEraser,
    deleteConfirm,
    setDeleteConfirm,
    canvasRef,
    makeCanvasRef,
    activeCustomPage,
    activePage,
    completed,
    totalColorable,
    startMakingOutline,
    drawMakingOutline,
    stopMakingOutline,
    startEditingPixel,
    continueEditingPixel,
    stopEditingPixel,
    saveCustomPage,
    deleteCustomPage,
    changePage,
    startDrawing,
    draw,
    stopDrawing,
    savePicture,
  } = app;

  return (
    <section className="workspace">
      {/* The title and page arrows stay consistent across all workspace modes. */}
      <div className="page-title">
        <div>
          <span className="page-tag">
            {mode === "make"
              ? "Create your own"
              : mode === "delete"
                ? "Manage your creations"
                : mode === "gallery"
                  ? "Finished masterpieces"
                  : `Page ${pageIndex + 1} of ${pages.length + customPages.length}`}
          </span>
          <h1>
            {mode === "make"
              ? "Make a Coloring Page"
              : mode === "delete"
                ? "Delete Custom Pages"
                : mode === "gallery"
                  ? "My Art Gallery"
                  : activeCustomPage?.title || activePage.title}
          </h1>
        </div>
        <div className="page-arrows">
          {!["make", "delete", "gallery"].includes(mode) && (
            <button
              aria-label="Previous page"
              onClick={() =>
                changePage(
                  (pageIndex + pages.length + customPages.length - 1) %
                    (pages.length + customPages.length),
                )
              }
            >
              ‹
            </button>
          )}
          {!["make", "delete", "gallery"].includes(mode) && (
            <button
              aria-label="Next page"
              onClick={() =>
                changePage(
                  (pageIndex + 1) % (pages.length + customPages.length),
                )
              }
            >
              ›
            </button>
          )}
        </div>
      </div>

      {/* Render exactly one workspace task: create, manage, browse, or color. */}
      {mode === "make" ? (
        <div className="page-maker">
          <div className="maker-topline">
            <label>
              <span>Page title</span>
              <input
                value={pageTitle}
                maxLength={32}
                placeholder="My amazing coloring page"
                onChange={(event) => setPageTitle(event.target.value)}
              />
            </label>
            <div className="maker-type-toggle">
              <button
                className={makeType === "freehand" ? "active" : ""}
                onClick={() => setMakeType("freehand")}
              >
                Freehand Outline
              </button>
              <button
                className={makeType === "pixel" ? "active" : ""}
                onClick={() => setMakeType("pixel")}
              >
                Pixel Grid
              </button>
            </div>
          </div>

          {makeType === "freehand" ? (
            <div className="maker-canvas-wrap">
              <canvas
                ref={makeCanvasRef}
                width={EXPORT_SIZE}
                height={EXPORT_SIZE}
                className="maker-canvas"
                onPointerDown={startMakingOutline}
                onPointerMove={drawMakingOutline}
                onPointerUp={stopMakingOutline}
                onPointerCancel={stopMakingOutline}
                onLostPointerCapture={stopMakingOutline}
              />
              <span className="maker-tip">
                Draw bold outlines. You can color over them later.
              </span>
            </div>
          ) : (
            <div className="pixel-maker">
              <div className="pixel-toolbar">
                <div className="grid-size-toggle">
                  <button
                    className={gridSize === 16 ? "active" : ""}
                    onClick={() => {
                      setGridSize(16);
                      setMakePixels(new Set());
                    }}
                  >
                    16 × 16
                  </button>
                  <button
                    className={gridSize === 24 ? "active" : ""}
                    onClick={() => {
                      setGridSize(24);
                      setMakePixels(new Set());
                    }}
                  >
                    24 × 24
                  </button>
                </div>
                <button
                  className={`eraser-toggle ${makeEraser ? "active" : ""}`}
                  onClick={() => setMakeEraser((value) => !value)}
                >
                  {makeEraser ? "Eraser on" : "Eraser off"}
                </button>
              </div>
              <svg
                className="pixel-grid"
                viewBox={`0 0 ${gridSize} ${gridSize}`}
                aria-label={`${gridSize} by ${gridSize} pixel drawing grid`}
                onPointerDown={startEditingPixel}
                onPointerMove={continueEditingPixel}
                onPointerUp={stopEditingPixel}
                onPointerCancel={stopEditingPixel}
                onLostPointerCapture={stopEditingPixel}
              >
                {Array.from({ length: gridSize * gridSize }, (_, index) => (
                  <rect
                    key={index}
                    x={index % gridSize}
                    y={Math.floor(index / gridSize)}
                    width="1"
                    height="1"
                    fill={makePixels.has(index) ? "#3d3544" : "#fff"}
                    stroke="#d8d0da"
                    strokeWidth=".045"
                  />
                ))}
              </svg>
            </div>
          )}

          <div className="maker-actions">
            <button
              className="clear-maker"
              onClick={() => {
                if (makeType === "pixel") setMakePixels(new Set());
                else
                  makeCanvasRef.current
                    ?.getContext("2d")
                    ?.clearRect(0, 0, 520, 520);
              }}
            >
              <Icon name="trash" size={17} /> Clear
            </button>
            <button className="save-button" onClick={saveCustomPage}>
              <Icon name="check" size={17} /> Save to Coloring Book
            </button>
          </div>
        </div>
      ) : mode === "delete" ? (
        <div className="delete-manager">
          {customPages.length ? (
            <>
              <p className="manager-help">
                Choose a custom page below. Built-in coloring pages are
                always protected.
              </p>
              <div className="manager-grid">
                {customPages.map((page, customIndex) => {
                  const index = pages.length + customIndex;
                  return (
                    <button
                      key={page.id}
                      className={pageIndex === index ? "active" : ""}
                      onClick={() => changePage(index)}
                    >
                      {page.type === "freehand" ? (
                        <img src={page.image} alt="" />
                      ) : (
                        <svg viewBox="0 0 100 100" aria-hidden="true">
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
                  );
                })}
              </div>
              <div
                className={`manager-delete-action ${deleteConfirm ? "confirming" : ""}`}
              >
                {activeCustomPage ? (
                  deleteConfirm ? (
                    <>
                      <strong>
                        Delete “{activeCustomPage.title}” forever?
                      </strong>
                      <button
                        className="cancel-delete"
                        onClick={() => setDeleteConfirm(false)}
                      >
                        Cancel
                      </button>
                      <button
                        className="confirm-delete"
                        onClick={() =>
                          deleteCustomPage(pageIndex - pages.length)
                        }
                      >
                        Yes, delete page
                      </button>
                    </>
                  ) : (
                    <button
                      className="delete-selected-page"
                      onClick={() => setDeleteConfirm(true)}
                    >
                      <Icon name="trash" size={16} /> Delete “
                      {activeCustomPage.title}”
                    </button>
                  )
                ) : (
                  <span>Select a custom page to delete.</span>
                )}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <Icon name="trash" size={30} />
              <h2>No custom pages to delete</h2>
              <p>Pages made in Make a Page mode will appear here.</p>
            </div>
          )}
        </div>
      ) : mode === "gallery" ? (
        <div className="art-gallery">
          {galleryItems.length ? (
            <div className="gallery-grid">
              {galleryItems.map((item) => (
                <article key={item.id}>
                  <img src={item.image} alt={item.title} />
                  <div>
                    <span>
                      <strong>{item.title}</strong>
                      <small>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </small>
                    </span>
                    <a
                      href={item.image}
                      download={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`}
                      aria-label={`Download ${item.title}`}
                    >
                      <Icon name="download" size={16} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Icon name="gallery" size={34} />
              <h2>Your gallery is waiting</h2>
              <p>
                Color a page and choose Save picture. A copy will appear
                here automatically.
              </p>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="frame-picker">
            <span className="frame-picker-label">Frame</span>
            {frames.map((frame) => (
              <button
                key={frame.id}
                className={`${frame.id} ${selectedFrame === frame.id ? "active" : ""}`}
                onClick={() => setSelectedFrame(frame.id)}
              >
                <span className="frame-swatch" />
                {frame.label}
              </button>
            ))}
          </div>

          {/* Layer the SVG coloring page beneath the pointer-driven canvas. */}
          <div className="art-frame">
<ColoringArtwork app={app} />
            <canvas
              ref={canvasRef}
              width={EXPORT_SIZE}
              height={EXPORT_SIZE}
              className={
                mode === "draw" ||
                mode === "stickers" ||
                (mode === "paint" &&
                  (activeCustomPage?.type === "freehand" ||
                    !activeCustomPage))
                  ? `drawing-canvas active ${mode}`
                  : "drawing-canvas"
              }
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              onLostPointerCapture={stopDrawing}
            />
            {activeCustomPage?.type === "pixel" &&
              completed === totalColorable && (
                <>
                  <div className="confetti" aria-hidden="true">
                    {Array.from({ length: 24 }, (_, index) => (
                      <i
                        key={index}
                        style={{ "--i": index } as CSSProperties}
                      />
                    ))}
                  </div>
                  <div className="complete-badge" role="status">
                    <Icon name="sparkle" /> Amazing!
                  </div>
                </>
              )}
          </div>
        </>
      )}

      {!["make", "delete", "gallery"].includes(mode) && (
        <div className="mobile-save">
          <button className="save-button" onClick={savePicture}>
            <Icon name="download" size={17} /> Save my picture
          </button>
        </div>
      )}
      <p className="footer-note">
        Made for little artists • Your artwork stays on this device
      </p>
    </section>
  );
}
