# TECHVISTA NODE.JS

**Đề tài:** Xây dựng hệ thống quản lý và bán hàng thiết bị công nghệ TechVista bằng Node.js  
**Môn:** Ngôn ngữ phát triển ứng dụng mới  
**Lớp:** 24TXTHD1 - Hệ đào tạo từ xa - Khóa 2024–2027  
**Giảng viên:** Đỗ Gia Bảo

## 1. Thành viên

| STT | Họ và tên | MSSV | Module chính |
|---:|---|---|---|
| 1 | Lê Phan Tấn Hiệp | 2410060118 | Database, tích hợp hệ thống, dashboard, REST API |
| 2 | Nguyễn Hoàng Nam | 2410060123 | Tài khoản, đăng nhập, phân quyền, hồ sơ |
| 3 | Trịnh Tố Uyên | 2410060156 | Sản phẩm, danh mục, tìm kiếm, đánh giá |
| 4 | Hồ Nhật Minh | 2410060130 | Giỏ hàng, yêu thích, mã giảm giá |
| 5 | Nguyễn Hải Trung | 2410060187 | Đơn hàng, thanh toán, quản trị đơn, kiểm tra hệ thống |

Hướng dẫn riêng của từng thành viên nằm tại `docs/thanh-vien/` và được sao chép ra thư mục gốc với tên `README_01_...` đến `README_05_...` để dễ nhận biết khi chia source.

## 2. Công nghệ

- Node.js 18 trở lên.
- Express.js và Express Router.
- EJS, HTML5, CSS3, JavaScript.
- MySQL thông qua XAMPP/phpMyAdmin.
- `mysql2/promise` để truy vấn bất đồng bộ.
- `express-session` và `express-mysql-session` để quản lý phiên đăng nhập.
- `bcryptjs` để băm mật khẩu.
- `express-validator` để kiểm tra dữ liệu đầu vào.
- `helmet`, `compression`, `morgan`, `method-override`.
- REST API và Postman Collection.

## 3. Chức năng

### Khách hàng

1. Đăng ký, đăng nhập, đăng xuất.
2. Cập nhật hồ sơ và đổi mật khẩu.
3. Xem danh sách, chi tiết sản phẩm.
4. Tìm kiếm theo tên, SKU, thương hiệu và từ khóa.
5. Lọc theo danh mục, thương hiệu, khoảng giá; sắp xếp và phân trang.
6. Thêm/xóa sản phẩm yêu thích.
7. Thêm giỏ hàng, cập nhật số lượng, xóa sản phẩm; kiểm tra tồn kho.
8. Áp dụng mã giảm giá và xem phí vận chuyển.
9. Đặt hàng bằng MySQL transaction.
10. Xem lịch sử, chi tiết và hủy đơn trong trạng thái cho phép.
11. Gửi đánh giá sản phẩm và liên hệ hỗ trợ.

### Quản trị viên

1. Dashboard số liệu sản phẩm, người dùng, đơn hàng, doanh thu.
2. Biểu đồ doanh thu 6 tháng, sản phẩm bán chạy, cảnh báo tồn kho.
3. CRUD sản phẩm và danh mục.
4. Quản lý đơn hàng theo luồng trạng thái hợp lệ.
5. Quản lý vai trò và trạng thái người dùng.
6. CRUD mã giảm giá.
7. Duyệt hoặc từ chối đánh giá.
8. Tiếp nhận và cập nhật liên hệ khách hàng.

### REST API

- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/categories`
- `GET /api/orders/:code/status`
- `GET /api/admin/summary` - yêu cầu session admin.

## 4. Cấu trúc thư mục

```text
TechVista_NodeJS_HoanChinh/
├── database/                 # schema.sql và seed.sql
├── docs/                     # tài liệu API, phân công và README từng thành viên
├── postman/                  # Postman Collection và Environment
├── public/
│   ├── css/style.css
│   ├── images/               # ảnh giao diện và 16 sản phẩm SVG
│   └── js/app.js
├── scripts/                  # kiểm tra cú pháp và cấu trúc dự án
├── src/
│   ├── config/               # pool kết nối MySQL
│   ├── controllers/          # nhận request và điều phối nghiệp vụ
│   ├── middleware/           # auth, validation, error, global data
│   ├── models/               # truy vấn dữ liệu bằng mysql2
│   ├── routes/               # khai báo URL
│   ├── utils/                # hàm tính phí, mã đơn, mã giảm giá
│   └── app.js                # cấu hình Express
├── views/                    # giao diện EJS khách hàng và admin
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## 5. Cài đặt trên Windows với XAMPP

### Bước 1: Chuẩn bị

- Cài Node.js LTS.
- Cài XAMPP.
- Mở XAMPP Control Panel và bật **Apache** + **MySQL**.
- Mở `http://localhost/phpmyadmin`.

### Bước 2: Tạo database

1. Chọn tab **Import** trong phpMyAdmin.
2. Chạy `database/schema.sql`.
3. Tiếp tục chạy `database/seed.sql`.
4. Kiểm tra database `techvista_db` có 11 bảng nghiệp vụ.

### Bước 3: Cấu hình môi trường

Sao chép `.env.example` thành `.env`:

```env
PORT=3000
NODE_ENV=development
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=techvista_db
SESSION_SECRET=mot-chuoi-bi-mat-dai
```

Không đưa `.env` lên GitHub.

### Bước 4: Cài và chạy

```bash
npm install
npm run check
npm start
```

Mở `http://localhost:3000`.

## 6. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@techvista.local | 123456 |
| Khách hàng | customer@techvista.local | 123456 |

Nếu tài khoản mẫu không đăng nhập được do môi trường tạo hash khác, đăng ký một tài khoản mới trên giao diện; sau đó đổi trường `role` thành `admin` trong phpMyAdmin để kiểm tra trang quản trị.

## 7. Luồng nghiệp vụ quan trọng

### Đặt hàng

1. Controller đọc các sản phẩm trong giỏ và mở transaction.
2. MySQL khóa các dòng sản phẩm bằng `FOR UPDATE`.
3. Hệ thống kiểm tra trạng thái và tồn kho.
4. Kiểm tra mã giảm giá, tính tạm tính, giảm giá, phí giao hàng.
5. Tạo bản ghi `orders` và nhiều `order_details`.
6. Trừ tồn kho, tăng số lượng bán.
7. Tăng số lượt sử dụng coupon và xóa giỏ.
8. Commit. Khi có lỗi, rollback toàn bộ.

### Hủy đơn

Chỉ cho phép hủy khi đơn là `pending` hoặc `confirmed`. Hệ thống hoàn lại tồn kho và giảm `sold_count` trong cùng transaction.

### Phân quyền

- `requireAuth`: yêu cầu đăng nhập.
- `requireGuest`: chặn người đã đăng nhập vào trang đăng ký/đăng nhập.
- `requireAdmin`: chỉ cho role `admin` vào `/admin` và API quản trị.

## 8. Kiểm tra trước khi nộp

```bash
npm run check
```

Lệnh trên thực hiện:

- `node --check` cho toàn bộ file JavaScript.
- Kiểm tra các file bắt buộc.
- Kiểm tra cặp thẻ EJS và đường dẫn `include`.
- Kiểm tra 11 bảng bắt buộc trong `schema.sql`.

Sau đó kiểm tra thủ công: đăng ký, đăng nhập, tìm kiếm, giỏ hàng, mã giảm giá, đặt hàng, hủy đơn, CRUD admin và REST API.

## 9. GitHub

Không commit các mục sau:

```text
node_modules/
.env
*.log
```

Mỗi thành viên dùng tài khoản riêng, tạo branch theo README cá nhân và commit phần việc thật. Không chỉnh lùi ngày commit và không đưa mật khẩu hoặc khóa bí mật lên repository.
