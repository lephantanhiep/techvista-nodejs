# Migration module đơn hàng - Nguyễn Hải Trung

Dùng cho máy đã import `database/schema.sql` và `database/seed.sql` trước khi module này được bổ sung.

Trong phpMyAdmin:

1. Chọn database `techvista_db`.
2. Chọn **Nhập / Import**.
3. Chọn file `001_trung_order_status_history.sql`.
4. Bấm **Thực hiện / Go**.
5. Kiểm tra xuất hiện bảng `order_status_history`.

Máy cài mới chỉ cần chạy lại `schema.sql` rồi `seed.sql`; không cần chạy migration riêng.


## 002_uyen_verified_purchase_reviews.sql

Phần của Trịnh Tố Uyên: thêm cờ `verified_purchase` cho đánh giá sản phẩm, tạo chỉ mục và cập nhật dữ liệu đã có dựa trên đơn hàng hoàn thành.

Chạy sau migration 001:

```sql
SOURCE database/migrations/002_uyen_verified_purchase_reviews.sql;
```

Hoặc import trực tiếp bằng phpMyAdmin.

## 003_nam_account_security.sql

Phần của Nguyễn Hoàng Nam: tăng cường bảo mật tài khoản, thêm bộ đếm đăng nhập sai, khóa tạm, IP đăng nhập, thời điểm đổi mật khẩu và bảng `login_activity`.

Chạy sau migration 001 và 002:

```sql
SOURCE database/migrations/003_nam_account_security.sql;
```

Hoặc import trực tiếp bằng phpMyAdmin.


## 004_minh_cart_wishlist_coupon.sql

Phần của Hồ Nhật Minh: đồng bộ giỏ hàng, chuyển yêu thích vào giỏ, thêm giới hạn coupon theo từng khách và bảng `coupon_usages`.

Chạy sau migration 001, 002 và 003:

```sql
SOURCE database/migrations/004_minh_cart_wishlist_coupon.sql;
```

Hoặc import trực tiếp bằng phpMyAdmin.
