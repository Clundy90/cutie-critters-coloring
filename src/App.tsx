/** Composes the app header, tool controls, and active coloring workspace. */
import { Icon } from "./components/Icons";
import ToolPanel from "./components/ToolPanel";
import Workspace from "./components/Workspace";
import { useColoringApp } from "./hooks/useColoringApp";

export default function App() {
  const app = useColoringApp();
  const {
    mode,
    galleryItems,
    progress,
    activeCustomPage,
    savePicture,
  } = app;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="sparkle" size={18} />
          </span>
          <span>
            Cutie Critters <b>Color Club</b>
          </span>
        </div>
        <div className="top-actions">
          <div className="progress-pill">
            <span>
              {mode === "make"
                ? "Page maker"
                : mode === "delete"
                  ? "Page manager"
                  : mode === "gallery"
                    ? `${galleryItems.length} saved`
                    : activeCustomPage?.type === "freehand"
                      ? "Custom page"
                      : activeCustomPage
                        ? `${progress}% colored`
                        : "Coloring page"}
            </span>
            <div
              className="progress-track"
              hidden={!activeCustomPage}
            >
              <div style={{ width: `${progress}%` }} />
            </div>
          </div>
          {!["make", "delete", "gallery"].includes(mode) && (
            <button className="save-button" onClick={savePicture}>
              <Icon name="download" size={17} /> Save picture
            </button>
          )}
        </div>
      </header>

      <main>
        <ToolPanel app={app} />

        <Workspace app={app} />
      </main>
    </div>
  );
}
