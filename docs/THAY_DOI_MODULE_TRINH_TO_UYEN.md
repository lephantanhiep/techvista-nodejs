# THAY ĐỔI MODULE TRỊNH TỐ UYÊN

## Mục tiêu

Hoàn thiện module sản phẩm và đánh giá thành một phần việc độc lập có backend, database, giao diện khách hàng, giao diện admin và validation.

## Các thay đổi chính

### Danh mục sản phẩm

- Thêm bộ lọc còn hàng, đang giảm giá và mức rating tối thiểu.
- Thêm sắp xếp theo rating và phần trăm giảm giá.
- Bổ sung phần trăm giảm giá trong truy vấn sản phẩm.
- Lọc rating bằng `HAVING average_rating >= ?`.
- Bộ đếm sản phẩm dùng truy vấn con để đồng nhất với bộ lọc rating.

### Quản trị sản phẩm

- Bộ lọc danh mục, trạng thái, tồn kho và giảm giá.
- Validation giá gốc/giá bán.
- Kiểm tra trùng slug và SKU trước khi insert/update.
- Hiển thị rating và mức giảm giá trong bảng quản trị.

### Đánh giá xác thực

- Thêm cột `verified_purchase`.
- Kiểm tra đơn hoàn thành trước khi nhận đánh giá.
- Hiển thị thống kê 1–5 sao và nhãn đã mua hàng.
- Admin lọc đánh giá theo trạng thái xác thực và từ khóa.

## File migration

`database/migrations/002_uyen_verified_purchase_reviews.sql`

Chỉ import migration này khi database hiện tại đã có dữ liệu. Không chạy lại `schema.sql` trên database đang test.
