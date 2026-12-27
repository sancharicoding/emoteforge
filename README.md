# EmoteForge

A local-first Discord emoji, meme, and reaction-image creation studio built with **React**, **TypeScript**, **Tailwind CSS v4**, **Vite**, **Fabric.js**, **IndexedDB**, **JSZip**, and **UPNG.js**.

Everything works **100% locally without an AI subscription**. An optional server-side AI proxy is included if you want to connect an image-generation API safely without exposing API keys in frontend code.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

## Build for Production

```bash
npm run build
npm run preview
```

## Optional: Enable AI Emoji Generation

EmoteForge never stores API keys in browser code. To connect OpenAI's image generation API securely via the included local proxy:

```bash
export OPENAI_API_KEY="sk-your-key-here"
node server/ai-proxy.example.mjs
```

In another terminal, start the frontend:

```bash
npm run dev
```

Vite automatically proxies `/api/ai` requests to `http://127.0.0.1:8787`. Open the **AI Studio** tab in the left tool rail and click the refresh icon to verify connection status.

## Verified Discord Specifications

Default export presets reflect Discord's official documentation:
- **Custom Emoji**: `128 × 128 px`, max `256 KB` (PNG/JPEG/GIF/WebP/AVIF). Renders ~22–32 px inline in chat and larger in Wumboji mode.
- **Custom Sticker**: exact `320 × 320 px`, max `512 KB` (static PNG / animated APNG).

All dimension and byte limits are configurable inside the **Export** dialog.

## Features Implemented

- **Image Import**: File picker, drag-and-drop, multi-upload, clipboard paste (`Ctrl+V` / `Cmd+V`), and URL import with CORS/size/format validation.
- **Interactive Canvas Editor (Fabric.js)**: 512×512 square canvas, transparent checkerboard or solid background, drag/scale/rotate/flip, zoom controls, undo/redo (`Ctrl+Z` / `Ctrl+Y`), duplicate (`Ctrl+D`), delete (`Del`), and reset.
- **Cropping & Masking**: Freeform drag-and-resize crop box plus 1:1, 4:3, 3:4, circle, and rounded badge masks.
- **Typography & Telugu Support**: Multiple text layers with bold, align, fill, outline, drop shadow, letter spacing, top/bottom meme captions, meme style presets, and `Noto Sans Telugu` rendering.
- **Stickers & Shapes**: Built-in SVG meme props, Unicode emoji picker, and customizable geometric shapes.
- **Layer Management**: Reorder, show/hide, lock/unlock, duplicate, and delete layers.
- **Local Background Removal**: Offline contiguous flood-fill & global color-keying with auto edge detection, tolerance, and feathering.
- **Discord Preview Simulation**: Dark/light theme toggle, 16px/22px/48px/112px previews, inline message with English & Telugu text, reaction pills, Wumboji preview, and side-by-side variation comparison.
- **Discord-Ready Export & Batch ZIP**: Live dimensions/byte readout, automatic local PNG palette quantization via `upng-js` when over the KB limit, WebP/JPEG support, sanitized filenames, and multi-project ZIP downloads via `jszip`.
- **Personal Library (IndexedDB)**: Save/reopen full editable projects, thumbnails, categories, tags, search, favorites, rename, and delete.
- **Modular AI Studio**: 10 art styles, 12 expression presets, reference image upload, proxy configuration, and honest unconfigured status (never fakes outputs).

## Known Optional / Future Enhancements

- **Neural Background Matting**: Current background removal uses offline flood-fill / color-keying (best for solid/simple backgrounds). For cluttered real-world photos, optionally install `@imgly/background-removal` or connect a server-side `rembg` endpoint.
- **Animated GIF Export**: Imported animated GIFs load as a static first frame. Adding full multi-frame GIF editing/export requires a dedicated frame decoder/encoder (e.g., `gifenc` + `gifuct-js`).
- **Auto-Upload to Discord**: EmoteForge prepares downloadable files only; upload them in Discord under **Server Settings → Emoji / Stickers**.
