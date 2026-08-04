# BẢNG KIỂM THỬ CHỨC NĂNG TECHVISTA NODE.JS

| Mã | Chức năng | Dữ liệu/thao tác | Kết quả mong đợi |
|---|---|---|---|
| TV-N01 | Đăng ký hợp lệ | Email mới, mật khẩu 6+ ký tự | Tạo customer và tự đăng nhập |
| TV-N02 | Email đăng ký trùng | `customer@techvista.local` | Báo email đã sử dụng |
| TV-N03 | Đăng nhập sai | Sai mật khẩu | Không tạo session |
| TV-N04 | Tài khoản bị khóa | Admin đặt blocked | Không đăng nhập được |
| TV-N05 | Phân quyền | Customer mở `/admin` | Trang 403 |
| TV-N06 | Tìm kiếm | `q=laptop` | Chỉ trả sản phẩm phù hợp |
| TV-N07 | Lọc giá | 1–10 triệu | Giá nằm trong khoảng |
| TV-N08 | Phân trang | `page=2` | Danh sách và metadata đúng |
| TV-N09 | Thêm giỏ | Sản phẩm active, còn kho | Item được tạo/cộng số lượng |
| TV-N10 | Vượt tồn kho | Số lượng > stock | Báo lỗi, không cập nhật |
| TV-N11 | Yêu thích | Toggle hai lần | Thêm rồi xóa |
| TV-N12 | Coupon sai | Mã không tồn tại | Báo không hợp lệ |
| TV-N13 | Coupon chưa đủ đơn | TECH10, đơn < 5 triệu | Báo mức tối thiểu |
| TV-N14 | Checkout | Giỏ hợp lệ | Tạo order và details |
| TV-N15 | Transaction | Sửa stock thấp trước checkout | Rollback, không tạo đơn dở dang |
| TV-N16 | Hủy đơn | pending/confirmed | Hoàn stock, sold_count, coupon count |
| TV-N17 | Hủy quá muộn | shipping | Bị từ chối |
| TV-N18 | Luồng trạng thái | pending → completed | Bị từ chối |
| TV-N19 | CRUD sản phẩm | Thêm/sửa/tạm ẩn | Dữ liệu cập nhật đúng |
| TV-N20 | Xóa sản phẩm đã bán | Product có order_details | Không xóa, báo dùng inactive |
| TV-N21 | Duyệt review | pending → approved | Hiển thị ở chi tiết |
| TV-N22 | Liên hệ | Form hợp lệ | Tạo contact message |
| TV-N23 | API sản phẩm | limit=5 | HTTP 200, data tối đa 5 |
| TV-N24 | API id sai | ID không tồn tại | HTTP 404, success=false |
| TV-N25 | API admin | Customer/guest gọi summary | Bị chặn bởi requireAdmin |
