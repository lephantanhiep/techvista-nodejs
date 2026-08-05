# README 02 - NGUYỄN HOÀNG NAM - 2410060123

## Vai trò

Phụ trách **đăng ký, đăng nhập, đăng xuất, quản lý session, phân quyền, hồ sơ và đổi mật khẩu**.

## File cần đọc và review

- `src/controllers/authController.js`
- `src/controllers/accountController.js`
- `src/models/UserModel.js`
- `src/routes/authRoutes.js`, `src/routes/accountRoutes.js`
- `src/middleware/auth.js`
- `src/middleware/validation.js`: register/login/profile/password rules.
- `views/auth/`, `views/account/`
- Bảng `users` trong `database/schema.sql`.

## Luồng đăng nhập

1. Route nhận `POST /auth/dang-nhap`.
2. Express-validator kiểm tra email và mật khẩu rỗng.
3. Controller tìm user theo email.
4. `bcrypt.compare` so sánh mật khẩu với `password_hash`.
5. Kiểm tra `status` của tài khoản.
6. Lưu id, tên, email và role vào session.
7. Middleware sử dụng session để phân quyền.

## Luồng đăng ký

- Kiểm tra họ tên, email, số điện thoại, mật khẩu và xác nhận.
- Kiểm tra email trùng.
- Băm mật khẩu bằng `bcrypt.hash(..., 10)`.
- Tạo tài khoản customer và đăng nhập tự động.

## Cách kiểm tra

1. Đăng ký với email sai định dạng.
2. Đăng ký mật khẩu ngắn hoặc xác nhận khác nhau.
3. Đăng ký email đã tồn tại.
4. Đăng nhập sai mật khẩu.
5. Khóa tài khoản trong admin rồi thử đăng nhập.
6. Đổi mật khẩu với mật khẩu hiện tại sai.
7. Truy cập `/admin` bằng customer để thấy trang 403.

## Gợi ý branch và commit

- Branch: `feature/auth-user-profile`
- Commit: `feat: implement authentication, authorization and user profile`
- Commit bổ sung: `fix: improve account validation and password change flow`

## Câu hỏi review có thể gặp

- Vì sao không lưu mật khẩu dạng văn bản?
- Session khác cookie ở điểm nào?
- `requireAuth`, `requireGuest`, `requireAdmin` hoạt động ra sao?
- Vì sao chỉ lưu thông tin tối thiểu vào session?
- Khi logout, server xử lý session thế nào?

## Phần trình bày video

Demo đăng ký, đăng nhập, hồ sơ, đổi mật khẩu và thử truy cập admin bằng tài khoản khách hàng.
