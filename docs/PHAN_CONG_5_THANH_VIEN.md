# PHÂN CÔNG 5 THÀNH VIÊN

## Nguyên tắc

- Mỗi người đọc README riêng, chạy toàn bộ dự án trước khi sửa.
- Mỗi module có controller, model, route, view và bảng dữ liệu liên quan.
- Khi thay đổi file dùng chung như `src/app.js`, `style.css`, `schema.sql`, phải báo cho nhóm để tránh xung đột.
- Mỗi người cần hiểu luồng request → route → middleware → controller → model → database → EJS.

## Phân công

### 1. Lê Phan Tấn Hiệp - 2410060118

Database, cấu hình môi trường, tích hợp module, dashboard, REST API, tài liệu cài đặt và xử lý lỗi toàn cục.

### 2. Nguyễn Hoàng Nam - 2410060123

Đăng ký, đăng nhập, đăng xuất, session, bcrypt, phân quyền, hồ sơ và đổi mật khẩu.

### 3. Trịnh Tố Uyên - 2410060156

Danh mục, sản phẩm, tìm kiếm, lọc, phân trang, chi tiết sản phẩm và đánh giá.

### 4. Hồ Nhật Minh - 2410060130

Giỏ hàng, yêu thích, kiểm tra tồn kho, coupon và tính tạm tính/giảm giá/phí giao hàng.

### 5. Nguyễn Hải Trung - 2410060187

Checkout, order transaction, lịch sử đơn, hủy đơn, quản trị đơn hàng và kiểm tra tích hợp.

## File dùng chung

- `src/app.js`
- `views/partials/`
- `public/css/style.css`
- `database/schema.sql`, `seed.sql`
- `README.md`

Khi tách để commit, mỗi người chỉ sửa phần được giao và có thể bổ sung một thay đổi nhỏ thật như validation, giao diện hoặc tài liệu.
