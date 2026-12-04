/** Owns coloring state, canvas refs, persistence, and user actions. */
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import type {
  CustomPage,
  FrameType,
  GalleryItem,
  Mode,
  ShapeType,
  StickerType,
} from "../types";
import { palette, pages, stickers } from "../data/coloring";
import {
  CUSTOM_PAGES_KEY,
  GALLERY_KEY,
  loadCustomPages,
  loadGalleryItems,
  safelyStore,
} from "../lib/storage";
import {
  ART_SIZE,
  CANVAS_SCALE,
  EXPORT_SIZE,
  MAX_CANVAS_UNDO_STEPS,
  MAX_COLOR_UNDO_STEPS,
} from "../lib/constants";
import { drawShape, drawSticker } from "../lib/drawing";
import { findFloodFillRegion } from "../lib/floodFill";

export function useColoringApp() {
  // Tool selections and artwork state that drive the controls and coloring view.
  const [mode, setMode] = useState<Mode>("paint");
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [customColor, setCustomColor] = useState("#F06C9B");
  const [selectedSticker, setSelectedSticker] = useState<StickerType>("star");
  const [stickerSize, setStickerSize] = useState<"small" | "medium" | "large">(
    "medium",
  );
  const [selectedFrame, setSelectedFrame] = useState<FrameType>("plain");
  const [drawTool, setDrawTool] = useState<"brush" | "shape">("brush");
  const [selectedShape, setSelectedShape] = useState<ShapeType>("circle");
  const [shapeFilled, setShapeFilled] = useState(true);
  const [customPages, setCustomPages] = useState<CustomPage[]>(loadCustomPages);
  const [galleryItems, setGalleryItems] =
    useState<GalleryItem[]>(loadGalleryItems);
  const galleryItemsRef = useRef(galleryItems);
  const [makeType, setMakeType] = useState<"freehand" | "pixel">("freehand");
  const [pageTitle, setPageTitle] = useState("");
  const [gridSize, setGridSize] = useState<16 | 24>(16);
  const [makePixels, setMakePixels] = useState<Set<number>>(new Set());
  const [makeEraser, setMakeEraser] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [customPixelFills, setCustomPixelFills] = useState<
    Record<string, Record<number, string>>
  >({});
  const [message, setMessage] = useState("Pick a color and start creating!");
  const [brushSize, setBrushSize] = useState(12);

  // Canvas refs keep high-frequency pointer updates and undo snapshots off React state.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const makeCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const makeLastPoint = useRef<{ x: number; y: number } | null>(null);
  const makeLastPixel = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const isMakingRef = useRef(false);
  const drawingHistory = useRef<ImageData[]>([]);
  const pageDrawings = useRef<Record<number, ImageData>>({});
  const pageDrawingHistories = useRef<Record<number, ImageData[]>>({});
  const svgPageSources = useRef<Record<number, ImageData>>({});
  const svgPageReady = useRef(false);
  const customPixelHistories = useRef<Record<string, Record<number, string>[]>>(
    {},
  );
  const makerDraft = useRef<ImageData | null>(null);
  const discardMakerDraft = useRef(false);

  // Resolve the active SVG or user-created page and its progress display.
  const activeCustomPage =
    pageIndex >= pages.length
      ? customPages[pageIndex - pages.length]
      : undefined;
  const activePage = pages[Math.min(pageIndex, pages.length - 1)];
  const activeColor =
    selectedColor === palette.length
      ? { name: "Custom color", value: customColor, paint: customColor }
      : palette[selectedColor];

  const completed =
    activeCustomPage?.type === "pixel"
      ? Object.keys(customPixelFills[activeCustomPage.id] || {}).length
      : 0;
  const totalColorable =
    activeCustomPage?.type === "pixel"
      ? activeCustomPage.pixels?.length || 1
      : 0;
  const progress =
    totalColorable > 0 ? Math.round((completed / totalColorable) * 100) : 0;

  useEffect(() => {
    galleryItemsRef.current = galleryItems;
  }, [galleryItems]);

  // Restore per-page canvas drawings and preserve an unfinished maker draft between modes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx?.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
    const savedDrawing = pageDrawings.current[pageIndex];
    if (ctx && savedDrawing) ctx.putImageData(savedDrawing, 0, 0);
  }, [mode, pageIndex]);

  useEffect(() => {
    if (activeCustomPage || !("image" in activePage)) {
      svgPageReady.current = false;
      return;
    }

    const cachedSource = svgPageSources.current[pageIndex];
    if (cachedSource) {
      svgPageReady.current = true;
      return;
    }

    let cancelled = false;
    svgPageReady.current = false;
    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      if (!image.naturalWidth || !image.naturalHeight) {
        setMessage("This coloring page could not be loaded.");
        return;
      }

      const sourceCanvas = document.createElement("canvas");
      sourceCanvas.width = EXPORT_SIZE;
      sourceCanvas.height = EXPORT_SIZE;
      const context = sourceCanvas.getContext("2d", {
        willReadFrequently: true,
      });
      if (!context) {
        setMessage("This coloring page could not be prepared for filling.");
        return;
      }

      const aspectRatio = image.naturalWidth / image.naturalHeight;
      const width = Math.min(EXPORT_SIZE, EXPORT_SIZE * aspectRatio);
      const height = Math.min(EXPORT_SIZE, EXPORT_SIZE / aspectRatio);
      context.fillStyle = "#FFFDF9";
      context.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      context.drawImage(
        image,
        (EXPORT_SIZE - width) / 2,
        (EXPORT_SIZE - height) / 2,
        width,
        height,
      );
      svgPageSources.current[pageIndex] = context.getImageData(
        0,
        0,
        EXPORT_SIZE,
        EXPORT_SIZE,
      );
      svgPageReady.current = true;
    };
    image.onerror = () => {
      if (!cancelled) {
        svgPageReady.current = false;
        setMessage("This coloring page could not be loaded.");
      }
    };
    image.src = activePage.image;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [activeCustomPage, activePage, pageIndex]);

  useEffect(() => {
    if (mode !== "make" || makeType !== "freehand") return;
    const canvas = makeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx?.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
    if (ctx && makerDraft.current) ctx.putImageData(makerDraft.current, 0, 0);
    return () => {
      const currentContext = canvas.getContext("2d");
      if (discardMakerDraft.current) {
        makerDraft.current = null;
        discardMakerDraft.current = false;
      } else if (currentContext) {
        makerDraft.current = currentContext.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        );
      }
    };
  }, [mode, makeType]);

  const snapshotCurrentPage = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx)
      pageDrawings.current[pageIndex] = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      );
    pageDrawingHistories.current[pageIndex] = [...drawingHistory.current];
  };

  const switchMode = (nextMode: Mode) => {
    snapshotCurrentPage();
    isDrawingRef.current = false;
    lastPoint.current = null;
    setMode(nextMode);
  };

  const undo = () => {
    if (
      (mode === "draw" ||
        mode === "stickers" ||
        (mode === "paint" &&
          (activeCustomPage?.type === "freehand" ||
            (!activeCustomPage && "image" in activePage)))) &&
      drawingHistory.current.length
    ) {
      const ctx = canvasRef.current?.getContext("2d");
      const previous = drawingHistory.current.pop();
      if (ctx && previous) ctx.putImageData(previous, 0, 0);
      return;
    }
    if (mode === "paint" && activeCustomPage?.type === "pixel") {
      const pixelHistory =
        customPixelHistories.current[activeCustomPage.id] || [];
      const previous = pixelHistory.pop();
      if (previous) {
        setCustomPixelFills((all) => ({
          ...all,
          [activeCustomPage.id]: previous,
        }));
      }
      return;
    }
  };

  const clearAll = () => {
    if (activeCustomPage?.type === "pixel") {
      const current = customPixelFills[activeCustomPage.id] || {};
      customPixelHistories.current[activeCustomPage.id] = [
        ...(customPixelHistories.current[activeCustomPage.id] || []).slice(
          -(MAX_COLOR_UNDO_STEPS - 1),
        ),
        current,
      ];
      setCustomPixelFills((all) => ({ ...all, [activeCustomPage.id]: {} }));
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, ART_SIZE, ART_SIZE);
      drawingHistory.current = [];
      pageDrawingHistories.current[pageIndex] = [];
      setMessage("A fresh page! Make it colorful.");
      return;
    }
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) {
      drawingHistory.current.push(
        context.getImageData(0, 0, canvas.width, canvas.height),
      );
      if (drawingHistory.current.length > MAX_CANVAS_UNDO_STEPS)
        drawingHistory.current.shift();
      context.clearRect(0, 0, ART_SIZE, ART_SIZE);
      pageDrawingHistories.current[pageIndex] = [...drawingHistory.current];
    }
    setMessage("A fresh page! Make it colorful.");
  };

  const openMaker = () => {
    switchMode("make");
    setMessage("Create a brand-new page for your coloring book!");
  };

  // Pointer handlers for freehand and pixel-based custom page creation.
  const makeCanvasPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * ART_SIZE,
      y: ((event.clientY - rect.top) / rect.height) * ART_SIZE,
    };
  };

  const startMakingOutline = (event: PointerEvent<HTMLCanvasElement>) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    event.preventDefault();
    isMakingRef.current = true;
    makeCanvasRef.current
      ?.getContext("2d")
      ?.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
    makeLastPoint.current = makeCanvasPoint(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drawMakingOutline = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isMakingRef.current || !makeLastPoint.current) return;
    event.preventDefault();
    const ctx = makeCanvasRef.current?.getContext("2d");
    if (!ctx) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nativeEvents = event.nativeEvent.getCoalescedEvents?.() || [
      event.nativeEvent,
    ];
    nativeEvents.forEach((nativeEvent) => {
      const point = {
        x: ((nativeEvent.clientX - rect.left) / rect.width) * ART_SIZE,
        y: ((nativeEvent.clientY - rect.top) / rect.height) * ART_SIZE,
      };
      ctx.beginPath();
      ctx.moveTo(makeLastPoint.current!.x, makeLastPoint.current!.y);
      ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = "#3d3544";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      makeLastPoint.current = point;
    });
  };

  const stopMakingOutline = () => {
    isMakingRef.current = false;
    makeLastPoint.current = null;
    makeLastPixel.current = null;
  };

  const editPixel = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const column = Math.max(
      0,
      Math.min(
        gridSize - 1,
        Math.floor(((event.clientX - rect.left) / rect.width) * gridSize),
      ),
    );
    const row = Math.max(
      0,
      Math.min(
        gridSize - 1,
        Math.floor(((event.clientY - rect.top) / rect.height) * gridSize),
      ),
    );
    const index = row * gridSize + column;
    const previous = makeLastPixel.current;
    const changedPixels: number[] = [];
    if (previous === null) {
      changedPixels.push(index);
    } else {
      let x0 = previous % gridSize;
      let y0 = Math.floor(previous / gridSize);
      const x1 = column;
      const y1 = row;
      const dx = Math.abs(x1 - x0);
      const dy = -Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1;
      const sy = y0 < y1 ? 1 : -1;
      let error = dx + dy;
      while (true) {
        changedPixels.push(y0 * gridSize + x0);
        if (x0 === x1 && y0 === y1) break;
        const doubled = 2 * error;
        if (doubled >= dy) {
          error += dy;
          x0 += sx;
        }
        if (doubled <= dx) {
          error += dx;
          y0 += sy;
        }
      }
    }
    makeLastPixel.current = index;
    setMakePixels((current) => {
      const next = new Set(current);
      changedPixels.forEach((pixel) => {
        if (makeEraser) next.delete(pixel);
        else next.add(pixel);
      });
      return next;
    });
  };

  const startEditingPixel = (event: PointerEvent<SVGSVGElement>) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    event.preventDefault();
    isMakingRef.current = true;
    makeLastPixel.current = null;
    editPixel(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const continueEditingPixel = (event: PointerEvent<SVGSVGElement>) => {
    if (!isMakingRef.current) return;
    event.preventDefault();
    editPixel(event);
  };

  const stopEditingPixel = () => {
    isMakingRef.current = false;
    makeLastPixel.current = null;
  };

  const colorCustomPixel = (pixel: number) => {
    if (mode !== "paint" || activeCustomPage?.type !== "pixel") return;
    const pageId = activeCustomPage.id;
    const current = customPixelFills[pageId] || {};
    customPixelHistories.current[pageId] = [
      ...(customPixelHistories.current[pageId] || []).slice(
        -(MAX_COLOR_UNDO_STEPS - 1),
      ),
      current,
    ];
    setCustomPixelFills((all) => ({
      ...all,
      [pageId]: {
        ...(all[pageId] || {}),
        [pixel]: activeColor.value,
      },
    }));
  };

  const saveCustomPage = () => {
    const title = pageTitle.trim() || "My Custom Page";
    let customPage: CustomPage;
    try {
      if (makeType === "freehand") {
        const image = makeCanvasRef.current?.toDataURL("image/png");
        if (!image) throw new Error("Missing canvas");
        customPage = {
          id: `custom-${Date.now()}`,
          title,
          type: "freehand",
          image,
        };
      } else {
        customPage = {
          id: `custom-${Date.now()}`,
          title,
          type: "pixel",
          gridSize,
          pixels: Array.from(makePixels),
        };
      }
    } catch {
      setMessage(
        "This page could not be saved. Try clearing part of the drawing.",
      );
      return;
    }
    const nextPages = [...customPages, customPage];
    if (!safelyStore(CUSTOM_PAGES_KEY, nextPages)) {
      setMessage(
        "This page is too large for device storage. Try a simpler drawing or delete an older custom page.",
      );
      return;
    }
    setCustomPages(nextPages);
    const nextIndex = pages.length + nextPages.length - 1;
    setPageIndex(nextIndex);
    drawingHistory.current = [];
    pageDrawingHistories.current[nextIndex] = [];
    if (makeType === "freehand") discardMakerDraft.current = true;
    setMode("paint");
    setPageTitle("");
    setMakePixels(new Set());
    setMessage("Your new page is in the coloring book!");
  };

  // Page-management actions keep saved artwork and undo buffers aligned by index.
  const deleteCustomPage = (customIndex: number) => {
    const targetIndex = pages.length + customIndex;
    const pageToDelete = customPages[customIndex];
    if (!pageToDelete) return;
    const nextPages = customPages.filter((_, index) => index !== customIndex);
    if (!safelyStore(CUSTOM_PAGES_KEY, nextPages)) {
      setMessage(
        "This page could not be deleted from device storage. Check your browser’s storage settings.",
      );
      return;
    }
    setCustomPages(nextPages);
    setCustomPixelFills((all) => {
      const next = { ...all };
      delete next[pageToDelete.id];
      return next;
    });
    delete customPixelHistories.current[pageToDelete.id];

    const removePageIndex = <Value,>(items: Record<number, Value>) => {
      const shifted: Record<number, Value> = {};
      Object.entries(items).forEach(([key, value]) => {
        const index = Number(key);
        if (index < targetIndex) shifted[index] = value;
        if (index > targetIndex) shifted[index - 1] = value;
      });
      return shifted;
    };
    pageDrawings.current = removePageIndex(pageDrawings.current);
    const shiftedDrawingHistories = removePageIndex(
      pageDrawingHistories.current,
    );
    pageDrawingHistories.current = shiftedDrawingHistories;
    if (pageIndex === targetIndex) {
      const nextIndex =
        mode === "delete" && nextPages.length
          ? pages.length + Math.min(customIndex, nextPages.length - 1)
          : 0;
      setPageIndex(nextIndex);
      drawingHistory.current = [...(shiftedDrawingHistories[nextIndex] || [])];
      if (mode !== "delete") setMode("paint");
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, ART_SIZE, ART_SIZE);
    } else if (pageIndex > targetIndex) {
      setPageIndex((current) => current - 1);
    }
    setDeleteConfirm(false);
    setMessage(`“${pageToDelete.title}” was removed from your coloring book.`);
  };

  const changePage = (nextIndex: number) => {
    const pageCount = pages.length + customPages.length;
    if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= pageCount)
      return;
    if (nextIndex === pageIndex && mode !== "make") return;
    snapshotCurrentPage();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    setPageIndex(nextIndex);
    setDeleteConfirm(false);
    if ((nextIndex >= pages.length && mode !== "delete") || mode === "make")
      setMode("paint");
    setMessage("New page! Pick a color and make it yours.");
    drawingHistory.current = [
      ...(pageDrawingHistories.current[nextIndex] || []),
    ];
    if (canvas && ctx) {
      ctx.clearRect(0, 0, ART_SIZE, ART_SIZE);
      const savedDrawing = pageDrawings.current[nextIndex];
      if (savedDrawing) ctx.putImageData(savedDrawing, 0, 0);
    }
  };

  const pointerPosition = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * ART_SIZE,
      y: ((event.clientY - rect.top) / rect.height) * ART_SIZE,
    };
  };

  const fillSvgRegion = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
  ) => {
    const source = svgPageSources.current[pageIndex];
    if (!svgPageReady.current || !source) {
      setMessage("The coloring page is still loading. Try again in a moment.");
      return;
    }

    const region = findFloodFillRegion(
      source,
      Math.round(x * CANVAS_SCALE),
      Math.round(y * CANVAS_SCALE),
    );
    if (!region) {
      setMessage("That area is not enclosed. Tap inside a closed shape.");
      return;
    }

    const fillCanvas = document.createElement("canvas");
    fillCanvas.width = canvas.width;
    fillCanvas.height = canvas.height;
    const fillContext = fillCanvas.getContext("2d");
    if (!fillContext) {
      setMessage("The fill could not be prepared. Please try again.");
      return;
    }

    fillContext.fillStyle = activeColor.paint || activeColor.value;
    fillContext.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = fillContext.getImageData(0, 0, 1, 1).data;
    const fillImage = fillContext.createImageData(canvas.width, canvas.height);
    for (const pixel of region) {
      const offset = pixel * 4;
      fillImage.data[offset] = red;
      fillImage.data[offset + 1] = green;
      fillImage.data[offset + 2] = blue;
      fillImage.data[offset + 3] = alpha;
    }
    fillContext.putImageData(fillImage, 0, 0);

    drawingHistory.current.push(
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    );
    if (drawingHistory.current.length > MAX_CANVAS_UNDO_STEPS)
      drawingHistory.current.shift();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fillCanvas, 0, 0);
    ctx.restore();
    setMessage(`${activeColor.name} fill added!`);
  };

  // Drawing and sticker input is kept on the canvas so it can be resized and exported.
  const startDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    event.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
    if (mode === "paint" && !activeCustomPage) {
      const point = pointerPosition(event);
      fillSvgRegion(ctx, canvas, point.x, point.y);
      return;
    }
    drawingHistory.current.push(
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    );
    if (drawingHistory.current.length > MAX_CANVAS_UNDO_STEPS)
      drawingHistory.current.shift();
    if (mode === "stickers") {
      const point = pointerPosition(event);
      const sizes = { small: 34, medium: 54, large: 78 };
      drawSticker(
        ctx,
        selectedSticker,
        point.x,
        point.y,
        sizes[stickerSize],
        activeColor.paint || activeColor.value,
      );
      setMessage(
        `${stickers.find((sticker) => sticker.id === selectedSticker)?.label} sticker added!`,
      );
      return;
    }
    if (mode === "draw" && drawTool === "shape") {
      const point = pointerPosition(event);
      drawShape(
        ctx,
        selectedShape,
        point.x,
        point.y,
        Math.max(24, brushSize * 2.4),
        activeColor.paint || activeColor.value,
        shapeFilled,
      );
      isDrawingRef.current = true;
      lastPoint.current = point;
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }
    isDrawingRef.current = true;
    lastPoint.current = pointerPosition(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const draw = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPoint.current) return;
    event.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nativeEvents = event.nativeEvent.getCoalescedEvents?.() || [
      event.nativeEvent,
    ];
    nativeEvents.forEach((nativeEvent) => {
      const point = {
        x: ((nativeEvent.clientX - rect.left) / rect.width) * ART_SIZE,
        y: ((nativeEvent.clientY - rect.top) / rect.height) * ART_SIZE,
      };
      if (mode === "draw" && drawTool === "shape") {
        const distance = Math.hypot(
          point.x - lastPoint.current!.x,
          point.y - lastPoint.current!.y,
        );
        const size = Math.max(24, brushSize * 2.4);
        if (distance >= size * 0.72) {
          drawShape(
            ctx,
            selectedShape,
            point.x,
            point.y,
            size,
            activeColor.paint || activeColor.value,
            shapeFilled,
          );
          lastPoint.current = point;
        }
        return;
      }
      ctx.beginPath();
      ctx.moveTo(lastPoint.current!.x, lastPoint.current!.y);
      ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = activeColor.paint || activeColor.value;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      lastPoint.current = point;
    });
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
    lastPoint.current = null;
  };

  const savePicture = () => {
    // Export the SVG artwork and transparent canvas strokes as one downloadable image.
    const output = document.createElement("canvas");
    const size = EXPORT_SIZE;
    output.width = size;
    output.height = size;
    const ctx = output.getContext("2d");
    if (!ctx) {
      setMessage("This picture could not be prepared. Please try again.");
      return;
    }
    ctx.fillStyle = "#FFF8ED";
    ctx.fillRect(0, 0, size, size);

    const sourceSvg = document.querySelector<SVGSVGElement>("#coloring-art");
    if (!sourceSvg) {
      setMessage("The coloring page could not be found. Please try again.");
      return;
    }
    const svg = sourceSvg.cloneNode(true);
    if (!(svg instanceof SVGSVGElement)) {
      setMessage("The coloring page could not be copied. Please try again.");
      return;
    }
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    const data = new XMLSerializer().serializeToString(svg);
    const overlay = document.createElement("canvas");
    overlay.width = size;
    overlay.height = size;
    if (canvasRef.current)
      overlay.getContext("2d")?.drawImage(canvasRef.current, 0, 0, size, size);
    const artworkTitle = activeCustomPage?.title || activePage.title;
    const filenameTitle = activeCustomPage?.title || activePage.short;
    const image = new Image();
    image.onload = () => {
      try {
        ctx.drawImage(image, 0, 0, size, size);
        ctx.drawImage(overlay, 0, 0, size, size);
        const savedImage = output.toDataURL("image/png");
        const galleryItem: GalleryItem = {
          id: `art-${Date.now()}`,
          title: artworkTitle,
          image: savedImage,
          createdAt: new Date().toISOString(),
        };
        let nextGallery = [galleryItem, ...galleryItemsRef.current].slice(
          0,
          12,
        );
        let stored = safelyStore(GALLERY_KEY, nextGallery);
        while (!stored && nextGallery.length > 1) {
          nextGallery = nextGallery.slice(0, -1);
          stored = safelyStore(GALLERY_KEY, nextGallery);
        }
        if (stored) {
          galleryItemsRef.current = nextGallery;
          setGalleryItems(nextGallery);
        }

        const link = document.createElement("a");
        link.download = `${filenameTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-cutie-masterpiece.png`;
        link.href = savedImage;
        link.click();
        setMessage(
          stored
            ? "Picture downloaded and added to your gallery!"
            : "Picture downloaded, but device storage is full.",
        );
      } catch {
        setMessage("This picture could not be exported. Please try again.");
      } finally {
        URL.revokeObjectURL(image.src);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(image.src);
      setMessage("This picture could not be rendered. Please try again.");
    };
    image.src = URL.createObjectURL(
      new Blob([data], { type: "image/svg+xml;charset=utf-8" }),
    );
  };


  return {
    mode,
    setMode,
    pageIndex,
    setPageIndex,
    selectedColor,
    setSelectedColor,
    customColor,
    setCustomColor,
    selectedSticker,
    setSelectedSticker,
    stickerSize,
    setStickerSize,
    selectedFrame,
    setSelectedFrame,
    drawTool,
    setDrawTool,
    selectedShape,
    setSelectedShape,
    shapeFilled,
    setShapeFilled,
    customPages,
    setCustomPages,
    galleryItems,
    setGalleryItems,
    galleryItemsRef,
    customPixelHistories,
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
    customPixelFills,
    setCustomPixelFills,
    message,
    setMessage,
    brushSize,
    setBrushSize,
    canvasRef,
    makeCanvasRef,
    activeCustomPage,
    activePage,
    activeColor,
    completed,
    totalColorable,
    progress,
    snapshotCurrentPage,
    switchMode,
    undo,
    clearAll,
    openMaker,
    startMakingOutline,
    drawMakingOutline,
    stopMakingOutline,
    editPixel,
    startEditingPixel,
    continueEditingPixel,
    stopEditingPixel,
    colorCustomPixel,
    saveCustomPage,
    deleteCustomPage,
    changePage,
    startDrawing,
    draw,
    stopDrawing,
    savePicture
  };
}

export type ColoringAppController = ReturnType<typeof useColoringApp>;
