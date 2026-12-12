# Hướng dẫn triển khai Portal Sư đoàn 5 trên Windows Server 2019 (Mạng LAN)

## 1. Yêu cầu hệ thống
- **Hệ điều hành**: Windows Server 2019 (64-bit)
- **Cơ sở dữ liệu**: PostgreSQL 16 (hoặc 15/14) cài đặt cục bộ trên máy chủ
- **Trình quản lý dịch vụ**: WinSW v2.x (`WinSW-x64.exe` đổi tên thành `PortalSuDoanService.exe`)

## 2. Chuẩn bị cơ sở dữ liệu PostgreSQL
1. Tạo database mới tên `portal_su_doan` (encoding `UTF8`).
2. Không cần chạy script SQL thủ công: khi `PortalSuDoan.exe` khởi động lần đầu sẽ tự động `AutoMigrate` toàn bộ bảng và `SeedAll` dữ liệu mặc định (Menu 2 cấp, Chuyên mục, Lịch sử đơn vị, Kho lưu trữ, Tài khoản `admin`).

## 3. Cấu hình thư mục triển khai
Tạo thư mục `C:\PortalSuDoan\` và chép các tệp sau vào:
- `PortalSuDoan.exe` (tệp thực thi duy nhất đã nhúng sẵn Frontend)
- `PortalSuDoanService.exe` (tệp WinSW-x64.exe đổi tên)
- `PortalSuDoanService.xml`
- `.env` (sao chép từ `.env.production.example` và điền mật khẩu PostgreSQL + `JWT_SECRET`)

## 4. Cài đặt & Khởi chạy Windows Service
Mở **Command Prompt (Run as Administrator)** tại `C:\PortalSuDoan\`:
```cmd
PortalSuDoanService.exe install
PortalSuDoanService.exe start
```
*(Lưu ý: nếu tên service PostgreSQL trên máy là `postgresql-x64-15` hoặc `postgresql-x64-14`, sửa thẻ `<depend>` trong `PortalSuDoanService.xml` cho khớp).*

## 5. Mở Firewall & Truy cập trong mạng LAN
Mở cổng `8080` (TCP Inbound) trên Windows Defender Firewall. Các máy trạm trong mạng LAN (Chrome 78+) truy cập qua `http://<IP-May-Chu>:8080`.
