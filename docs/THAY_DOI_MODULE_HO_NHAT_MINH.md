# THAY ĐỔI MODULE HỒ NHẬT MINH

## Phạm vi

Module giỏ hàng, danh sách yêu thích, coupon và tính giá trước thanh toán.

## Chức năng mới

1. Tự đồng bộ giỏ hàng với tồn kho khi khách mở trang giỏ.
2. Tự xóa sản phẩm ngừng bán/hết hàng và giảm số lượng nếu tồn kho thấp hơn giỏ.
3. Xóa toàn bộ giỏ hàng có xác nhận.
4. Chuyển một hoặc toàn bộ sản phẩm yêu thích vào giỏ bằng transaction.
5. Giữ lại sản phẩm không thể mua trong danh sách yêu thích.
6. Hiển thị tiến độ đạt miễn phí giao hàng.
7. Liệt kê coupon phù hợp với giá trị giỏ hàng.
8. Giới hạn số lần dùng coupon cho từng tài khoản.
9. Ghi bảng lịch sử `coupon_usages`; đơn bị hủy được trả lại lượt coupon.
10. Admin cấu hình giới hạn toàn hệ thống và giới hạn mỗi khách.

## Database

- Bổ sung `coupons.per_user_limit`.
- Tạo bảng `coupon_usages`.
- Migration: `database/migrations/004_minh_cart_wishlist_coupon.sql`.
