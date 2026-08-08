# README 04 - HỒ NHẬT MINH - 2410060130

## Vai trò

Phụ trách **giỏ hàng, sản phẩm yêu thích, đồng bộ tồn kho, mã giảm giá theo từng khách hàng và tính toán giá trị thanh toán**.

## Chức năng đã thực hiện

### 1. Đồng bộ giỏ hàng với tồn kho

- Khi mở trang giỏ, hệ thống khóa và kiểm tra lại từng sản phẩm.
- Sản phẩm hết hàng hoặc ngừng bán được tự động loại khỏi giỏ.
- Nếu số lượng trong giỏ lớn hơn tồn kho mới, hệ thống hạ về mức tồn kho thực tế.
- Khách hàng nhận thông báo rõ sản phẩm nào bị xóa hoặc điều chỉnh.

### 2. Quản lý giỏ hàng

- Thêm sản phẩm bằng transaction và khóa dòng sản phẩm.
- Cập nhật số lượng, kiểm tra quyền sở hữu item và tồn kho.
- Xóa từng sản phẩm hoặc xóa toàn bộ giỏ.
- Hiển thị phí giao hàng dự kiến và thanh tiến độ miễn phí vận chuyển.

### 3. Chuyển sản phẩm yêu thích vào giỏ

- Chuyển từng sản phẩm yêu thích vào giỏ.
- Chuyển toàn bộ sản phẩm còn hàng bằng một transaction.
- Chỉ xóa khỏi yêu thích khi thêm giỏ thành công.
- Sản phẩm hết hàng hoặc giỏ đã đạt tồn kho vẫn được giữ lại.

### 4. Coupon cá nhân hóa

- Hiển thị các coupon đang hoạt động ngay tại trang giỏ.
- Cho biết mã đã đủ điều kiện hay cần mua thêm bao nhiêu tiền.
- Bổ sung `per_user_limit` để giới hạn số lần dùng của từng khách.
- Tạo bảng `coupon_usages` ghi coupon, khách hàng, đơn hàng và trạng thái sử dụng.
- Khi hủy đơn, hệ thống trả lại lượt coupon cho khách.
- Admin cấu hình giới hạn toàn hệ thống và giới hạn mỗi khách.

## File phụ trách

- `src/models/CartModel.js`
- `src/models/WishlistModel.js`
- `src/models/CouponModel.js`
- `src/controllers/cartController.js`
- `src/controllers/wishlistController.js`
- Phần coupon trong `src/controllers/orderController.js`
- Phần coupon trong `src/models/OrderModel.js`
- `src/routes/cartRoutes.js`
- `src/routes/wishlistRoutes.js`
- `views/cart/index.ejs`
- `views/wishlist/index.ejs`
- `views/admin/coupons/`
- Phần coupon trong `views/orders/checkout.ejs`
- `database/migrations/004_minh_cart_wishlist_coupon.sql`

## Database

- `carts`, `cart_items`, `wishlists`, `coupons`.
- Cột mới: `coupons.per_user_limit`.
- Bảng mới: `coupon_usages`.

## Cách kiểm tra

1. Giảm tồn kho sản phẩm thấp hơn số lượng trong giỏ rồi mở lại `/gio-hang`.
2. Chuyển một sản phẩm từ yêu thích vào giỏ.
3. Chuyển toàn bộ danh sách yêu thích.
4. Kiểm tra sản phẩm hết hàng vẫn còn trong yêu thích.
5. Xóa toàn bộ giỏ hàng.
6. Dùng coupon đủ điều kiện từ trang giỏ.
7. Đặt hai đơn bằng coupon có giới hạn mỗi khách là 1.
8. Hủy đơn đầu rồi kiểm tra coupon dùng lại được.
9. Admin sửa giới hạn mỗi khách trong trang quản lý mã giảm giá.

## Branch và commit

- Branch: `feature/minh-cart-wishlist-coupon`
- Commit chính: `feat: add cart synchronization and per-user coupon limits`
- Commit bổ sung: `feat: move wishlist items to cart with transaction`

## Câu hỏi review

- Vì sao phải kiểm tra tồn kho lại khi mở giỏ và khi checkout?
- Vì sao chuyển yêu thích vào giỏ cần transaction?
- `usage_limit` khác `per_user_limit` thế nào?
- Bảng `coupon_usages` giải quyết vấn đề gì?
- Vì sao đơn hủy phải trả lại lượt coupon?

## Phần trình bày video

Demo đồng bộ tồn kho, chuyển yêu thích vào giỏ, coupon phù hợp, giới hạn mỗi khách và thao tác hủy đơn trả lượt coupon.
