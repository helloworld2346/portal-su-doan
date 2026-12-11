# PROJECT RULES: CỔNG THÔNG TIN ĐIỆN TỬ NỘI BỘ SƯ ĐOÀN (`portal-su-doan`)

## 0. BẮT BUỘC ĐỌC SKILLS & RULES TRƯỚC KHI LÀM VIỆC
Trước khi viết code, thiết kế UI, sửa lỗi hoặc build release, AI Agent **PHẢI** kiểm tra và đọc các tài liệu liên quan trong:
- `.agents/rules/` (toàn bộ quy tắc dự án)
- `.agents/skills/` (đặc biệt là `gate-ui-chrome78`, `build-windows-release`, `impeccable`, `design-taste-frontend`)

---

## 1. KIẾN TRÚC & CÔNG NGHỆ CỐT LÕI
- **Backend**: Go (Golang), RESTful API (`chi` hoặc `gin`), nhúng toàn bộ Frontend build vào 1 file thực thi duy nhất qua `embed.FS`.
- **Database**: **PostgreSQL** (`pgx/v5` hoặc `gorm`), chạy service cục bộ trên Windows Server 2019. Tự động chạy migration & seed dữ liệu mẫu (Navbar 2 cấp, danh mục, tài khoản mặc định) khi khởi động.
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v3.4 + React Router + `@tanstack/react-query` + `zustand` + `axios` + `react-hook-form` + `zod` + `react-icons`.
- **Triển khai**: Cross-compile từ macOS ra `PortalSuDoan.exe` (`GOOS=windows GOARCH=amd64`), chạy dưới dạng Windows Service bằng **WinSW**.

---

## 2. RÀNG BUỘC MÔI TRƯỜNG LAN & CHROME 78+
1. **Không phụ thuộc Internet (Offline 100%)**:
   - Tuyệt đối KHÔNG dùng CDN ngoài (Google Fonts, icon CDN, script CDN, ảnh ngoài).
   - Toàn bộ font chữ, icon (`react-icons`), ảnh mặc định/placeholder phải được bundle nội bộ.
2. **Tương thích tuyệt đối Chrome 78+**:
   - `vite.config.ts` phải cấu hình `build.target: 'chrome78'`.
   - Không dùng CSS hiện đại không hỗ trợ trên Chrome 78 (`subgrid`, `:has()`, `aspect-ratio` nếu chưa có fallback, `@container`, v.v.).
   - Ưu tiên Flexbox/CSS Grid cơ bản, layout Desktop-first (1280px–1920px).

---

## 3. QUY CHUẨN GIAO DIỆN & BẢNG MÀU
- **Phong cách**: Báo chí chính thống Quân đội (`cand.vn`, `baoquankhu7.vn`).
- **Bảng màu bắt buộc**:
  - Primary: `#2596be`
  - Dark Primary / Hover: `#186885`
  - Nền Đa phương tiện: `#134E63`
  - Nền trang: `#F4F7F9`
  - Nền thẻ: `#FFFFFF`
  - Điểm nhấn (Accent): `#F6E05E`

---

## 4. PHÂN QUYỀN CMS (3 ROLES)
Mọi API quản trị (`/api/cms/...`) phải đi qua JWT Auth + RBAC Middleware:
- **Admin**: Toàn quyền (User, Menu/Navbar động 2 cấp, Danh bạ Web/IP nội bộ, Chuyên mục, Khẩu hiệu, Bài viết).
- **Editor (Biên tập viên)**: Tạo, sửa mọi bài viết, duyệt & xuất bản (`published`) hoặc trả lại bài của Cộng tác viên; quản lý Tin Thủ trưởng & Đa phương tiện.
- **Contributor (Cộng tác viên)**: Chỉ tạo bài mới, sửa bài nháp (`draft`) của chính mình và gửi chờ duyệt (`pending`). Không được tự xuất bản hay sửa/xóa bài người khác.

---

## 5. QUY TẮC CODE & KIỂM CHỨNG
- **Frontend**: Luôn chạy `npm run build` (`tsc --noEmit && vite build`) sau khi sửa code để đảm bảo không lỗi TypeScript.
- **Backend**: Luôn chạy `go test ./...` hoặc `go build ./...` sau khi sửa code Go.
- **Bảo mật**: Không lưu secret/password cứng trong code frontend; mọi dữ liệu nhạy cảm cấu hình qua `.env` hoặc file config cục bộ của server.
