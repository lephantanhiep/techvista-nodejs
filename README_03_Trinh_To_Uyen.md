# README 03 - TRỊNH TỐ UYÊN - 2410060156

## 1. Vai trò trong dự án

Phụ trách module **danh mục, sản phẩm, tìm kiếm - lọc nâng cao và đánh giá mua hàng xác thực**.

Phần này gồm cả giao diện khách hàng, giao diện quản trị, truy vấn MySQL, validation và kiểm soát nghiệp vụ đánh giá.

## 2. Chức năng do Tố Uyên hoàn thiện

### 2.1. Tìm kiếm và lọc sản phẩm nâng cao

- Tìm theo tên, thương hiệu, SKU và từ khóa.
- Lọc theo danh mục, thương hiệu và khoảng giá.
- Lọc sản phẩm còn hàng.
- Lọc sản phẩm đang giảm giá.
- Lọc theo mức đánh giá tối thiểu 3, 4 hoặc 5 sao.
- Sắp xếp theo mới nhất, bán chạy, giá, đánh giá cao và mức giảm giá.
- Giữ nguyên bộ lọc khi chuyển trang.
- Tự đổi vị trí giá từ/giá đến khi người dùng nhập ngược.

### 2.2. Quản trị sản phẩm an toàn hơn

- Lọc trong admin theo danh mục, trạng thái, mức tồn kho và sản phẩm giảm giá.
- Kiểm tra giá bán phải lớn hơn 0.
- Giá gốc không được nhỏ hơn giá bán.
- Không cho nhập tồn kho âm.
- Kiểm tra trùng SKU và slug trước khi ghi vào MySQL.
- Hiển thị thông báo lỗi rõ ràng thay vì lỗi database thô.
- Hiển thị rating, số lượt đánh giá và phần trăm giảm giá ở danh sách admin.

### 2.3. Đánh giá mua hàng xác thực

- Chỉ khách có đơn hàng `completed` chứa sản phẩm mới được gửi đánh giá.
- Đánh giá hợp lệ được gắn cờ `verified_purchase`.
- Trang chi tiết hiển thị nhãn **Đã mua hàng**.
- Hiển thị thống kê số đánh giá từ 1 đến 5 sao.
- Admin tìm kiếm đánh giá theo khách hàng, email hoặc sản phẩm.
- Admin lọc đánh giá xác thực/chưa xác thực và trạng thái duyệt.

## 3. File chính cần đọc và review

- `src/models/ProductModel.js`
- `src/models/ReviewModel.js`
- `src/controllers/productController.js`
- `src/controllers/reviewController.js`
- Phần sản phẩm và đánh giá trong `src/controllers/adminController.js`
- `src/middleware/validation.js`
- `views/products/index.ejs`
- `views/products/detail.ejs`
- `views/admin/products/index.ejs`
- `views/admin/products/form.ejs`
- `views/admin/reviews/index.ejs`
- `database/migrations/002_uyen_verified_purchase_reviews.sql`

## 4. Database

Bảng dùng trực tiếp:

- `categories`
- `products`
- `product_reviews`
- `orders`
- `order_details`

Migration bổ sung:

```text
database/migrations/002_uyen_verified_purchase_reviews.sql
```

Migration thêm cột:

```sql
verified_purchase TINYINT(1) NOT NULL DEFAULT 0
```

Cột này giúp phân biệt đánh giá của khách đã hoàn thành giao dịch với đánh giá chưa được xác thực.

## 5. Cách test module

1. Import migration `002_uyen_verified_purchase_reviews.sql`.
2. Chạy server và mở `/san-pham`.
3. Thử lọc còn hàng, giảm giá và từ 4 sao.
4. Thử sắp xếp đánh giá cao và giảm giá nhiều.
5. Đăng nhập admin, vào `/admin/san-pham` và thử bộ lọc tồn kho.
6. Thêm sản phẩm với SKU hoặc slug trùng để kiểm tra validation.
7. Thử nhập giá gốc thấp hơn giá bán.
8. Đăng nhập `customer@techvista.local`, mở sản phẩm Nova X Pro và gửi đánh giá.
9. Mở sản phẩm chưa từng mua để xác nhận hệ thống không cho gửi đánh giá.
10. Vào `/admin/danh-gia`, lọc đánh giá mua hàng xác thực và duyệt đánh giá.

## 6. Branch và commit GitHub

Branch đề nghị:

```text
feature/uyen-products-reviews
```

Commit đề nghị:

```text
feat: add advanced product filters and verified purchase reviews
```

Có thể tách thành hai commit:

```text
feat: improve product search, stock and sale filters
feat: verify completed purchases before product reviews
```

## 7. Nội dung trình bày video

1. Giới thiệu phần phụ trách.
2. Demo lọc sản phẩm còn hàng, giảm giá và mức sao.
3. Demo admin lọc tồn kho và kiểm tra trùng SKU/slug.
4. Demo khách đã mua được đánh giá.
5. Demo nhãn mua hàng xác thực và thống kê 1–5 sao.
6. Demo admin lọc và duyệt đánh giá.

## 8. Câu hỏi review có thể gặp

- Vì sao không nối trực tiếp chuỗi tìm kiếm vào SQL?
- `HAVING` được dùng thế nào khi lọc rating trung bình?
- Vì sao cần phân biệt `WHERE` và `HAVING`?
- Cách kiểm tra khách đã mua sản phẩm bằng `orders` và `order_details`?
- Vì sao SKU và slug phải unique?
- Tại sao đánh giá mới phải ở trạng thái `pending`?
