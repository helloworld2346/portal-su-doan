---
name: build-windows-release
description: Cross-compile workflow from macOS to a single self-contained Windows Server 2019 executable (PortalSuDoan.exe) with embedded frontend and WinSW service packaging.
---

# Build Windows Release (macOS → Windows Server 2019)

## Architecture
1. Build React/Vite frontend (`frontend/dist`) with `target: 'chrome78'`.
2. Sync `frontend/dist` into `backend/web/dist`.
3. Embed all frontend assets in Go using `//go:embed all:dist` with SPA fallback routing (non-`/api` and non-`/uploads` routes serve `index.html`).
4. Cross-compile from macOS to Windows amd64:
   ```bash
   CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o ../release/PortalSuDoan.exe ./cmd/server
   ```

## WinSW Packaging
- Include `deployment/windows/PortalSuDoanService.xml` configured to run `PortalSuDoan.exe` as a Windows Service.
- Declare `<depend>postgresql-x64-16</depend>` (configurable to match installed PostgreSQL Windows service name) so the portal starts after PostgreSQL.
- Include `.env.production.example` and step-by-step LAN deployment instructions.
