# Framecraft

A browser-based mockup and screenshot studio for turning raw captures into polished device frames, social graphics, and animated showcase loops—entirely client-side with zero uploads to external servers.

## Features

- **Device & Browser Frames** — Minimal, Glass Ring, Safari (Light/Dark), Chrome (Light/Dark), Arc Frame, MacBook Pro, iPad Pro, iPhone 16 Pro, Pixel 9, and Gallery Mat, with selectable hardware finishes (Black, Titanium, Silver, Desert, Slate Blue) and editable browser URL bars.
- **Multi-Screen Compositions** — Switch between `Single`, `Suite` (desktop + mobile), `Dual` (side-by-side phones), and `Stack` (layered deck) layouts.
- **Direct Manipulation & 3D Perspective** — Drag directly on the canvas to reposition or hold `Alt` (or switch to **Tilt 3D**) to orbit perspective angles interactively. Also includes quick angle presets (`Flat`, `Hero L`, `Hero R`, `Iso`, `Tilt`, `Pitch`) and an in-panel 2D tilt trackpad.
- **Magic Match Backgrounds** — Automatically extracts a harmonized color palette from any uploaded or pasted screenshot. Choose from curated studio wallpapers, linear/mesh gradients, solid colors, custom uploaded images, or transparent cutouts.
- **Atmosphere & Overlays** — Tune backdrop blur, brightness, spotlight, vignette, film grain, dot/grid texture patterns, glass glare sheen, customizable shadows (including color-matched glow), headlines/subheadlines, and corner watermarks.
- **Presets Library** — Includes 12 curated compositions across `SaaS`, `Mobile`, `Social`, and `Editorial` categories, plus saving, searching, and deleting custom presets in `localStorage`.
- **Aspect Ratios & Guides** — Built-in presets for X / Twitter, Instagram (Post, Portrait, Story), LinkedIn, Dribbble, Product Hunt, App Store, OpenGraph, 16:9, Ultrawide, and custom dimensions, plus toggleable rule-of-thirds and center guides.
- **High-Res & Animated Export** — Export crisp `1×`, `2×`, or `3×` PNG, JPEG, or WebP images (with optional transparent background), copy high-res PNGs directly to the clipboard, or record live motion presets (`Gentle Float`, `Slow Tilt`, `Zoom Reveal`, `Orbit Drift`, `Angle Sweep`) to WebM video right in the browser.
- **Dark & Light Studio Themes** — Switch themes seamlessly with persisted preferences.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` / `Cmd` + `V` | Paste screenshot directly from clipboard |
| `Ctrl` / `Cmd` + `E` | Open export dialog |
| `Ctrl` / `Cmd` + `Z` | Undo last change |
| `Ctrl` / `Cmd` + `Shift` + `Z` | Redo change |
| `R` | Shuffle backdrop and studio styling |
| `G` | Toggle composition guides |
| `Alt` + Drag | Tilt 3D perspective directly on canvas |
| `Ctrl` / `Cmd` + Scroll | Zoom preview in or out |
| `?` | Show keyboard shortcuts dialog |

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8** (configured with relative `./` base path for static hosting)
- **Tailwind CSS v4**
- **Lucide React** icons
- **HTML5 Canvas 2D** & **MediaRecorder API** for high-resolution perspective-projected image export and WebM animation rendering

## Local Development

Requires Node.js 20 or later.

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev

# Type-check the codebase
npm run lint

# Build for production (outputs to ./dist)
npm run build

# Preview the production build locally
npm run preview
```

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml` and uses a relative Vite `base` path (`./`), so bundled assets and studio wallpapers resolve cleanly under repository subpaths (`https://<username>.github.io/<repo>/`) or custom domains.

1. Push the project to a GitHub repository on the `main` branch.
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Subsequent pushes to `main` (or manual runs from the **Actions** tab) will automatically build and deploy the site.

To override the base path manually during a build, set `VITE_BASE_PATH`:

```bash
VITE_BASE_PATH=/your-repo-name/ npm run build
```

## Project Structure

```text
├── .github/workflows/deploy-pages.yml  # Automated GitHub Pages deployment
├── src/
│   ├── assets/images/                  # Bundled studio backdrop wallpapers
│   ├── components/
│   │   ├── CanvasStage.tsx             # Interactive preview stage, drag/tilt, toolbar
│   │   ├── DeviceFrameView.tsx         # Live hardware & browser frame components
│   │   ├── ExportModal.tsx             # PNG/JPEG/WebP export & clipboard dialog
│   │   ├── Header.tsx                  # Studio navigation & theme switcher
│   │   ├── InspectorPanel.tsx          # Mockup, Style, Canvas, Effects, Motion controls
│   │   ├── PresetLibraryView.tsx       # Curated & saved preset gallery
│   │   └── ShortcutsModal.tsx          # Keyboard shortcuts reference
│   ├── data/presets.ts                 # Wallpapers, gradients, devices, ratios, presets
│   ├── types/mockup.ts                 # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── colorExtractor.ts           # Dominant palette extraction for Magic Match
│   │   ├── exportRenderer.ts           # Canvas 2D compositor, 3D mesh, WebM recorder
│   │   ├── motionMath.ts               # Shared motion preset delta calculations
│   │   └── sampleScreens.ts            # Procedural sample UI screenshots
│   ├── App.tsx                         # Root state, undo/redo, paste & shortcuts
│   ├── index.css                       # Tailwind v4 setup, themes, slider styles
│   └── main.tsx                        # React entry point
├── index.html
├── tsconfig.json
└── vite.config.ts
```

## Privacy

All image processing, palette extraction, mockup rendering, preset storage, and video encoding happen locally in your browser. Uploaded or pasted screenshots are never sent to a server.
