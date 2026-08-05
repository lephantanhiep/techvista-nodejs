# README 02 - NGUYỄN HOÀNG NAM - 2410060123

## 1. Vai trò trong nhóm

Phụ trách module **tài khoản, xác thực, phân quyền và bảo mật đăng nhập**. Module này gồm cả giao diện khách hàng, controller, model, validation, session và chức năng quản trị mở khóa đăng nhập.

## 2. Chức năng chính đã thực hiện

1. Đăng ký tài khoản khách hàng.
2. Kiểm tra email trùng và chuẩn hóa email chữ thường.
3. Chính sách mật khẩu mạnh:
   - Từ 8 đến 72 ký tự.
   - Có chữ hoa, chữ thường và chữ số.
   - Không chứa khoảng trắng.
4. Băm mật khẩu bằng `bcryptjs` trước khi lưu MySQL.
5. Đăng nhập bằng email và mật khẩu.
6. Khóa đăng nhập tạm 15 phút sau 5 lần nhập sai.
7. Tự mở khóa khi hết thời hạn.
8. Ghi lịch sử đăng nhập thành công, thất bại, bị chặn, đăng xuất và đổi mật khẩu.
9. Ghi nhận địa chỉ IP và user-agent của hoạt động đăng nhập.
10. Tạo session id mới sau khi đăng nhập để giảm nguy cơ session fixation.
11. Phân quyền bằng `requireAuth`, `requireGuest`, `requireAdmin`.
12. Cập nhật hồ sơ cá nhân.
13. Đổi mật khẩu, không cho dùng lại mật khẩu hiện tại.
14. Làm mới session sau khi đổi mật khẩu.
15. Trang **Bảo mật & hoạt động** cho khách hàng xem lịch sử đăng nhập.
16. Admin xem số lần đăng nhập sai, thời gian khóa và mở khóa đăng nhập.

## 3. File Nam phụ trách

### Backend

- `src/controllers/authController.js`
- `src/controllers/accountController.js`
- `src/models/UserModel.js`
- `src/routes/authRoutes.js`
- `src/routes/accountRoutes.js`
- `src/middleware/auth.js`
- Phần `registerRules`, `loginRules`, `profileRules`, `passwordRules` trong `src/middleware/validation.js`
- Phần người dùng trong `src/controllers/adminController.js`
- Phần người dùng trong `src/routes/adminRoutes.js`

### Giao diện

- `views/auth/login.ejs`
- `views/auth/register.ejs`
- `views/account/profile.ejs`
- `views/account/change-password.ejs`
- `views/account/security.ejs`
- `views/admin/users/index.ejs`
- Phần liên kết bảo mật trong `views/partials/header.ejs`
- Phần CSS bảo mật ở cuối `public/css/style.css`

### Database

- Các cột bảo mật bổ sung trong bảng `users`.
- Bảng `login_activity`.
- Migration: `database/migrations/003_nam_account_security.sql`.

## 4. Cấu trúc dữ liệu bảo mật

### Cột mới của bảng `users`

```sql
failed_login_attempts INT NOT NULL DEFAULT 0
locked_until DATETIME NULL
last_login_ip VARCHAR(64) NULL
password_changed_at DATETIME NULL
```

### Bảng `login_activity`

Lưu các trường:

- `user_id`: tài khoản liên quan, có thể NULL khi email không tồn tại.
- `email`: email được dùng khi thao tác.
- `ip_address`: địa chỉ IP máy gửi request.
- `user_agent`: thông tin trình duyệt.
- `status`: loại hoạt động.
- `note`: mô tả ngắn.
- `created_at`: thời gian ghi nhận.

## 5. Luồng đăng nhập an toàn

1. Express-validator kiểm tra email và mật khẩu.
2. Controller tìm tài khoản theo email.
3. Nếu thời gian khóa tạm đã hết, hệ thống đặt lại số lần sai.
4. Nếu vẫn đang khóa, request bị từ chối và ghi `blocked`.
5. `bcrypt.compare` so sánh mật khẩu với hash.
6. Khi sai, tăng `failed_login_attempts`.
7. Đủ 5 lần sai, đặt `locked_until = NOW() + 15 phút`.
8. Khi đúng, kiểm tra trạng thái tài khoản.
9. Tạo lại session id bằng `req.session.regenerate`.
10. Lưu thông tin tối thiểu của user vào session.
11. Đặt lại bộ đếm sai, cập nhật IP và thời gian đăng nhập.
12. Ghi hoạt động `success` vào `login_activity`.

## 6. Cách cài module trên database đã có

Trong phpMyAdmin:

1. Chọn database `techvista_db`.
2. Chọn **Nhập / Import**.
3. Chọn file:

```text
database/migrations/003_nam_account_security.sql
```

4. Bấm **Thực hiện / Go**.
5. Kiểm tra bảng `users` có các cột bảo mật mới.
6. Kiểm tra xuất hiện bảng `login_activity`.

Không chạy lại `schema.sql` trên database đang test vì file đó sẽ tạo lại cấu trúc và xóa dữ liệu cũ.

## 7. Kịch bản kiểm tra

### Đăng ký

1. Nhập mật khẩu `123456` → phải báo chưa đủ mạnh.
2. Nhập `TechVista2026` → hợp lệ.
3. Nhập email đã có → báo email đã được sử dụng.

### Khóa đăng nhập tạm

1. Chọn một tài khoản customer.
2. Nhập sai mật khẩu 5 lần.
3. Lần tiếp theo phải báo tài khoản khóa tạm 15 phút.
4. Vào admin → Người dùng để xem số lần sai và thời gian khóa.
5. Bấm **Mở khóa đăng nhập**.
6. Đăng nhập lại bằng mật khẩu đúng.

### Đổi mật khẩu

1. Nhập sai mật khẩu hiện tại → bị từ chối.
2. Nhập mật khẩu mới giống mật khẩu hiện tại → bị từ chối.
3. Nhập mật khẩu yếu → hiển thị lỗi chi tiết.
4. Đổi thành công → chuyển đến trang bảo mật.
5. Kiểm tra hoạt động `Đổi mật khẩu` được ghi nhận.

### Phân quyền

1. Đăng nhập customer.
2. Mở `/admin`.
3. Hệ thống phải trả trang 403.

## 8. Branch và commit

```text
Branch: feature/nam-account-security
```

Commit gợi ý:

```text
feat: add login protection and account activity history
```

Hoặc chia thành hai commit:

```text
feat: lock account temporarily after failed logins
feat: add account security page and admin unlock action
```

## 9. Nội dung trình bày

> Em phụ trách module tài khoản và bảo mật đăng nhập. Hệ thống băm mật khẩu bằng bcrypt, quản lý phiên bằng express-session, khóa tạm tài khoản sau 5 lần đăng nhập sai, lưu lịch sử hoạt động cùng IP và cho quản trị viên mở khóa. Khi đăng nhập hoặc đổi mật khẩu thành công, session id được tạo mới để tăng an toàn.

Demo theo thứ tự:

1. Đăng ký với mật khẩu yếu và mật khẩu hợp lệ.
2. Đăng nhập sai nhiều lần để kích hoạt khóa tạm.
3. Mở trang admin người dùng và mở khóa.
4. Đăng nhập thành công.
5. Mở trang `/tai-khoan/bao-mat` xem lịch sử hoạt động.
6. Thử customer truy cập `/admin` để minh họa phân quyền.
