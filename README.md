# Cutie Critters Coloring

A browser-based coloring app built with React, TypeScript, and Vite. Choose a
built-in or SVG coloring page, color freely, draw and add stickers, make custom
pages, and save finished pictures to the local gallery.

## Run locally

```sh
npm install
npm run dev
```

Run the production checks with `npm run build` and `npm run lint`. Use
`npm run preview` to serve the production build locally.

## Project layout

- `src/App.tsx` composes the app header, tool panel, and workspace.
- `src/components/ToolPanel.tsx` renders mode, page, palette, and tool controls.
- `src/components/Workspace.tsx` renders the page maker, gallery, and artwork.
- `src/hooks/useColoringApp.ts` owns app state, canvas interactions, and actions.
- `src/data/coloring.ts` defines the built-in scenes, palettes, and tool choices.
- SVG coloring pages are served from `public/coloring book pages/`; add each
  page to the SVG page list in `src/data/coloring.ts`. In paint mode, click
  inside an enclosed shape to fill it.
- `src/lib/storage.ts` validates and saves custom pages and gallery pictures.
- `src/lib/constants.ts` defines canvas dimensions and undo limits.
- `src/lib/drawing.ts` contains the canvas drawing primitives.
- `src/types.ts` contains shared app and artwork types.

Custom pages and saved pictures stay in this browser's local storage.
