# README 05 - NGUYỄN HẢI TRUNG - 2410060187

## Vai trò

Phụ trách **checkout, tạo đơn bằng transaction, lịch sử/chi tiết đơn, hủy đơn, quản trị trạng thái đơn và kiểm tra tích hợp**.

## File cần đọc và review

- `src/models/OrderModel.js`
- `src/controllers/orderController.js`
- `src/routes/orderRoutes.js`
- Phần đơn hàng trong `src/controllers/adminController.js` và `adminRoutes.js`.
- `views/orders/`, `views/admin/orders/`
- Bảng `orders`, `order_details` và liên kết với products/coupons/users.

## Transaction tạo đơn

1. Bắt đầu transaction.
2. Đọc cart và khóa products bằng `FOR UPDATE`.
3. Kiểm tra sản phẩm còn active và đủ stock.
4. Tính subtotal, discount, shipping và total.
5. Insert orders.
6. Insert từng order_details.
7. Trừ stock, tăng sold_count.
8. Cập nhật used_count của coupon.
9. Xóa cart items và commit.
10. Khi có lỗi, rollback để database trở về trạng thái trước đó.

## Luồng trạng thái

```text
pending -> confirmed -> shipping -> completed
     \-> cancelled       \-> cancelled (chỉ trước shipping)
```

- Khách hàng chỉ hủy ở pending/confirmed.
- Khi hủy, hệ thống hoàn tồn kho.
- Đơn COD hoàn thành sẽ cập nhật payment_status thành paid.

## Cách kiểm tra

1. Đặt đơn từ giỏ có nhiều sản phẩm.
2. Kiểm tra orders, order_details và stock trong phpMyAdmin.
3. Hủy đơn và kiểm tra stock được hoàn lại.
4. Thử hủy đơn đang shipping.
5. Admin thử chuyển trạng thái sai thứ tự.
6. Thử checkout sau khi sửa stock xuống thấp trong database.
7. Kiểm tra trang lịch sử và chi tiết đơn.

## Gợi ý branch và commit

- Branch: `feature/order-checkout-integration`
- Commit: `feat: add transactional checkout and order lifecycle`
- Commit bổ sung: `test: verify order status and stock rollback scenarios`

## Câu hỏi review có thể gặp

- Transaction dùng để giải quyết vấn đề gì?
- `FOR UPDATE` có tác dụng gì?
- Vì sao order_details lưu lại product_name và unit_price?
- Khi sản phẩm bị xóa, lịch sử đơn có còn xem được không?
- Tại sao không cho chuyển trực tiếp pending sang completed?

## Phần trình bày video

Demo checkout, tạo đơn, kiểm tra database, admin xử lý trạng thái và khách hàng hủy đơn để chứng minh rollback tồn kho.
