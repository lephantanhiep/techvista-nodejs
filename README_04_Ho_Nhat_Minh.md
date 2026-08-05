# README 04 - HỒ NHẬT MINH - 2410060130

## Vai trò

Phụ trách **giỏ hàng, sản phẩm yêu thích, kiểm tra tồn kho, mã giảm giá và tính toán giá trị thanh toán**.

## File cần đọc và review

- `src/models/CartModel.js`, `WishlistModel.js`, `CouponModel.js`
- `src/controllers/cartController.js`, `wishlistController.js`
- `src/routes/cartRoutes.js`, `wishlistRoutes.js`
- `src/utils/helpers.js`: phí giao hàng và giảm giá.
- `views/cart/`, `views/wishlist/`, phần coupon trong `views/orders/checkout.ejs`.
- Bảng `carts`, `cart_items`, `wishlists`, `coupons`.

## Luồng giỏ hàng

1. Mỗi user có tối đa một cart.
2. Khi thêm sản phẩm, model kiểm tra trạng thái và khóa dòng sản phẩm.
3. Nếu sản phẩm đã có, hệ thống cộng số lượng; nếu chưa có thì insert.
4. Không cho số lượng vượt quá stock.
5. Cart summary dùng `SUM(quantity)` và `SUM(quantity * price)`.

## Luồng mã giảm giá

- Coupon phải active, còn hạn và chưa vượt usage limit.
- Đơn hàng phải đạt `min_order_amount`.
- Loại percent có thể bị giới hạn bởi `max_discount_amount`.
- Discount không thể lớn hơn subtotal.
- Phí giao hàng bằng 0 khi giá trị sau giảm từ 10 triệu.

## Cách kiểm tra

1. Thêm cùng một sản phẩm hai lần.
2. Nhập số lượng vượt tồn kho.
3. Cập nhật số lượng và xóa item.
4. Thêm/xóa yêu thích từ thẻ và trang chi tiết.
5. Thử TECH10 với đơn dưới và trên 5 triệu.
6. Thử mã không tồn tại hoặc hết hạn.
7. Kiểm tra phí giao hàng quanh mốc 10 triệu.

## Gợi ý branch và commit

- Branch: `feature/cart-wishlist-coupon`
- Commit: `feat: implement cart, wishlist and coupon calculation`
- Commit bổ sung: `fix: validate stock and discount boundaries`

## Câu hỏi review có thể gặp

- Vì sao cần carts và cart_items?
- Unique key trong cart_items dùng để làm gì?
- Hệ thống xử lý khi hai người cùng mua sản phẩm ít tồn kho thế nào?
- Phần trăm giảm giá và giảm cố định khác nhau ra sao?
- Vì sao vẫn phải kiểm tra tồn kho ở checkout dù đã kiểm tra lúc thêm giỏ?

## Phần trình bày video

Demo giỏ hàng, lỗi vượt tồn kho, yêu thích, áp dụng ba mã giảm giá và giải thích công thức tổng tiền.
