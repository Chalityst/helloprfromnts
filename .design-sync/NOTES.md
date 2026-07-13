# design-sync notes — helloprfromnts

- The DS package lives at `design-system/` (npm, `npm run build` → esbuild → `dist/index.js`, ESM, react/react-dom external, jsx=automatic).
- Components were ported literally from the user's hand-authored "Helloprfromnts Design System" Claude Design project (projectId `7cbeba60-f8ac-4e77-afc1-34bbbe24a11c`) — that project is the design source of truth and must NEVER be sync-targeted or overwritten.
- SF Pro is Apple-proprietary: deliberately not shipped. `--font-ui` uses the system font stack. Only `SA Xmas Mood` (fonts/SAXmasMood.otf) ships via @font-face.
- The user is very protective of the design — previews must compose the real components, never redesign.
- `GlassSlab` uses a canvas-generated SVG displacement backdrop-filter; in headless chromium the `backdrop-filter: url(#…)` path may not paint — the blur fallback is expected in screenshots.
- Windows dev machine: no MSVC, Gradle needs pinned JDK 21 (see repo README) — irrelevant to the DS but explains repo layout.

## Known render warns
- `[RENDER_THIN]` on PeopleIcon: benign — the preview is icon-only (no text), SVG paints fine (confirmed in review sheet).
- `[FONT_REMOTE]` "SF Pro", "Poppins": expected — SF Pro is intentionally system-stack (Apple-proprietary), Poppins loads from Google Fonts.
