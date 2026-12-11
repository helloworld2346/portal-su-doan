---
name: gate-ui-chrome78
description: Strict CSS, Tailwind, and JavaScript compatibility gate for Chrome 78+ on internal LAN Windows workstations.
---

# Gate UI Chrome 78+

Apply this skill whenever writing or modifying any frontend CSS, Tailwind utility classes, Vite config, or TypeScript/JSX code.

## Forbidden CSS / Tailwind Patterns (Chrome 78 breaks on these)
1. **No Flexbox `gap`**: Never use `gap-*`, `gap-x-*`, `gap-y-*`. Use negative-margin row wrappers (`-mx-3` + `px-3`), `space-x-*`, `space-y-*`, or explicit `mr-*` / `mb-*`.
2. **No CSS `inset` shorthand**: Never use `inset-*`, `inset-x-*`, `inset-y-*`. Always write explicit `top-0 right-0 bottom-0 left-0`.
3. **No CSS `aspect-ratio`**: Never use `aspect-*`. Use padding-bottom helpers (`.ratio-16-9`, `.ratio-3-2`, `.ratio-4-3` + `.ratio-inner`).
4. **No modern selectors / grid / color functions**: Never use `subgrid`, `:has()`, `:is()`, `:where()`, `@container`, `oklch()`, `lch()`, `lab()`, `color-mix()`.
5. **No external CDNs**: Zero Google Fonts links, zero icon CDNs, zero external image URLs. Bundle `@fontsource/*`, `react-icons`, and inline SVG/local assets.

## Required Build & Verification Gate
- `frontend/vite.config.ts` must keep `build.target: 'chrome78'`, `build.cssTarget: 'chrome78'`, and `esbuild.target: 'chrome78'`.
- After every UI change, run `make check-chrome78` (or `bash scripts/check-chrome78.sh`) and `make fe-build` and confirm zero errors.
