# README 01 - LÊ PHAN TẤN HIỆP - 2410060118

## Vai trò

Phụ trách **database, cấu hình hệ thống, tích hợp các module, dashboard quản trị và REST API**. Đây là phần kết nối các chức năng riêng thành một ứng dụng hoàn chỉnh.

## File cần đọc và review

- `database/schema.sql`: 11 bảng, khóa chính, khóa ngoại và index.
- `database/seed.sql`: dữ liệu 16 sản phẩm, tài khoản, coupon, đơn hàng mẫu.
- `src/config/database.js`: pool MySQL `mysql2/promise`.
- `src/app.js`, `server.js`: cấu hình Express, session store và điểm khởi động.
- `src/controllers/apiController.js`, `src/routes/apiRoutes.js`.
- `src/controllers/adminController.js`: phần `dashboard`.
- `src/models/OrderModel.js`: `dashboard`, `monthlyRevenue`, `topProducts`.
- `views/admin/dashboard.ejs`.
- `scripts/check-syntax.js`, `scripts/check-project.js`.

## Nội dung cần hiểu

1. Vì sao sử dụng connection pool thay cho mở kết nối mới mỗi request.
2. Tác dụng của `.env` và lý do không đưa `.env` lên GitHub.
3. Quan hệ giữa users, products, orders và order_details.
4. Cách session được lưu vào MySQL bằng `express-mysql-session`.
5. Cấu trúc JSON thống nhất của REST API.
6. Dashboard chỉ tính doanh thu của đơn `completed`.

## Cách kiểm tra

1. Chạy `schema.sql` rồi `seed.sql` trong phpMyAdmin.
2. Chạy `npm run check`.
3. Chạy `npm start`, quan sát thông báo kết nối MySQL.
4. Mở `/api/products`, thử `?q=laptop&sort=price_desc&page=1&limit=5`.
5. Đăng nhập admin, mở `/admin` và kiểm tra số liệu.
6. Tắt MySQL rồi chạy lại để quan sát thông báo lỗi kết nối.

## Gợi ý branch và commit

- Branch: `feature/database-api-dashboard`
- Commit: `feat: configure MySQL database, REST API and admin dashboard`
- Commit bổ sung: `docs: add database setup and API usage guide`

## Câu hỏi review có thể gặp

- Pool khác connection đơn lẻ như thế nào?
- Khóa ngoại giúp gì cho database?
- Vì sao orders và order_details phải tách bảng?
- REST API của đề tài trả dữ liệu theo cấu trúc nào?
- Tại sao doanh thu không tính đơn bị hủy?

## Phần trình bày video

Giới thiệu kiến trúc tổng thể, database ERD, cách chạy project, dashboard và một API có phân trang.
