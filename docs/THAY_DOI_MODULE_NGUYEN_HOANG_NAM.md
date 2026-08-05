# THAY ĐỔI MODULE NGUYỄN HOÀNG NAM

## Phạm vi

Module tài khoản, đăng ký, đăng nhập, session, phân quyền và bảo mật hoạt động.

## Thay đổi nổi bật

- Thêm chính sách mật khẩu mạnh.
- Khóa tạm 15 phút sau 5 lần đăng nhập sai.
- Tự mở khóa khi hết hạn.
- Tạo lại session id sau đăng nhập và đổi mật khẩu.
- Ghi IP, user-agent và lịch sử hoạt động tài khoản.
- Thêm trang khách hàng xem bảo mật và lịch sử đăng nhập.
- Admin xem trạng thái khóa tạm và mở khóa đăng nhập.
- Không cho đổi sang chính mật khẩu đang dùng.

## Database

Migration:

```text
database/migrations/003_nam_account_security.sql
```

Migration thêm bốn cột vào `users` và tạo bảng `login_activity`.

## Kiểm tra nhanh

1. Import migration 003.
2. Khởi động website.
3. Đăng nhập sai 5 lần.
4. Kiểm tra khóa tạm.
5. Admin mở khóa.
6. Đăng nhập đúng và mở `/tai-khoan/bao-mat`.
