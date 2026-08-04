# HƯỚNG DẪN CHẠY VÀ TEST TRƯỚC KHI ĐƯA LÊN GITHUB

Tài liệu này dùng sau khi nhóm nhận source hoàn chỉnh. Mục tiêu là để cả năm thành viên cùng chạy, hiểu và chỉnh một phần thật trước khi push.

## 1. Chuẩn bị môi trường

1. Cài Node.js LTS 18 trở lên.
2. Cài XAMPP, bật MySQL và Apache.
3. Mở phpMyAdmin tại `http://localhost/phpmyadmin`.
4. Import `database/schema.sql`, sau đó import `database/seed.sql`.
5. Sao chép `.env.example` thành `.env`.
6. Chạy `npm install`, `npm run check`, rồi `npm start`.
7. Truy cập `http://localhost:3000`.

## 2. Tài khoản mẫu

- Admin: `admin@techvista.local` / `123456`
- Khách hàng: `customer@techvista.local` / `123456`

## 3. Thứ tự test bắt buộc

### A. Khách chưa đăng nhập

- Mở trang chủ, danh sách, chi tiết, giới thiệu, FAQ, chính sách và liên hệ.
- Tìm `laptop`, lọc danh mục và khoảng giá.
- Mở URL `/admin`; hệ thống phải yêu cầu đăng nhập.

### B. Tài khoản

- Đăng ký email mới.
- Thử email sai, mật khẩu ngắn và xác nhận không khớp.
- Đăng nhập sai rồi đăng nhập đúng.
- Cập nhật hồ sơ, đổi mật khẩu, đăng xuất và đăng nhập lại.

### C. Sản phẩm, yêu thích và giỏ hàng

- Thêm/xóa yêu thích.
- Thêm cùng một sản phẩm nhiều lần.
- Cập nhật số lượng và thử vượt tồn kho.
- Xóa sản phẩm khỏi giỏ.

### D. Checkout và đơn hàng

- Dùng mã `TECH10`, `FREESHIP`, `TV200K`.
- Thử `TECH10` với đơn dưới 5 triệu: phải báo không đủ điều kiện.
- Đặt đơn hợp lệ và kiểm tra `orders`, `order_details`, `products.stock` trong phpMyAdmin.
- Hủy đơn pending/confirmed và kiểm tra tồn kho cùng `coupon.used_count` được hoàn lại.
- Thử hủy đơn shipping: phải bị từ chối.

### E. Quản trị

- Xem dashboard.
- Thêm, sửa, tạm ẩn sản phẩm.
- Thêm/sửa danh mục; thử slug trùng.
- Cập nhật đơn đúng và sai thứ tự.
- Khóa một customer rồi thử đăng nhập.
- Tạo mã giảm giá, duyệt đánh giá, cập nhật liên hệ.

### F. REST API

Import hai file trong `postman/`, sau đó chạy:

- `GET /api/products?page=1&limit=5`
- `GET /api/products?q=laptop`
- `GET /api/categories`
- `GET /api/orders/{orderCode}/status`
- `GET /api/admin/summary` sau khi đăng nhập admin trong cùng phiên.

## 4. Trước khi push

- Không có `.env`, `node_modules`, ảnh chụp chứa mật khẩu hoặc App Password.
- Chạy `npm run check` và lưu ảnh kết quả.
- Mỗi thành viên chỉnh một phần thật, tự chạy lại module và dùng tài khoản GitHub riêng.
- README cá nhân phải khớp với file được giao.
