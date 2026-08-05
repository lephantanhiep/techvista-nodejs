# README 03 - TRỊNH TỐ UYÊN - 2410060156

## Vai trò

Phụ trách **danh mục, sản phẩm, tìm kiếm, lọc, sắp xếp, phân trang, chi tiết sản phẩm và đánh giá**.

## File cần đọc và review

- `src/models/ProductModel.js`, `CategoryModel.js`, `ReviewModel.js`
- `src/controllers/productController.js`, `reviewController.js`
- `src/routes/productRoutes.js`, `reviewRoutes.js`
- `views/products/`, `views/partials/product-card.ejs`
- `views/admin/products/`, `views/admin/categories/`, `views/admin/reviews/`
- Bảng `categories`, `products`, `product_reviews`.

## Nội dung quan trọng

1. Query danh sách được ghép theo bộ lọc nhưng giá trị đầu vào dùng placeholder.
2. Trường sắp xếp chỉ lấy từ `sortMap`, không chèn trực tiếp dữ liệu tùy ý vào SQL.
3. Phân trang dùng page, limit và offset.
4. AVG rating chỉ tính đánh giá `approved`.
5. Đánh giá mới hoặc chỉnh sửa lại trở về trạng thái `pending`.
6. Quản trị viên có CRUD sản phẩm và duyệt đánh giá.

## Cách kiểm tra

1. Tìm từ khóa `laptop`.
2. Lọc danh mục, thương hiệu và giá.
3. Sắp xếp giá tăng/giảm, bán chạy và mới nhất.
4. Thử URL page lớn và page không hợp lệ.
5. Thêm sản phẩm trong admin rồi xem ở cửa hàng.
6. Tạm ẩn sản phẩm và xác nhận khách không còn thấy.
7. Gửi đánh giá, kiểm tra chưa hiển thị; admin duyệt rồi tải lại.

## Gợi ý branch và commit

- Branch: `feature/catalog-review`
- Commit: `feat: build product catalog, filters, pagination and reviews`
- Commit bổ sung: `feat: add admin product and category management`

## Câu hỏi review có thể gặp

- Làm sao hạn chế SQL Injection trong chức năng tìm kiếm?
- Tại sao danh sách sản phẩm cần phân trang?
- `slug` khác `id` như thế nào?
- Vì sao đánh giá phải duyệt?
- Cách tính rating trung bình trong SQL?

## Phần trình bày video

Demo tìm kiếm nhiều tiêu chí, xem chi tiết, quản trị CRUD và quy trình gửi/duyệt đánh giá.
