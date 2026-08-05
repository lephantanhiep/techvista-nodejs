# REST API VÀ POSTMAN

## Collection

Import hai file trong thư mục `postman/`:

- `TechVista_NodeJS.postman_collection.json`
- `TechVista_Local.postman_environment.json`

Chọn environment **TechVista Local**, chạy server tại `http://localhost:3000`, sau đó dùng Collection Runner.

## Quy ước response

Thành công:

```json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "limit": 12, "total": 16, "totalPages": 2 }
}
```

Thất bại:

```json
{ "success": false, "message": "Không tìm thấy sản phẩm." }
```

## API công khai

| Method | URL | Ý nghĩa |
|---|---|---|
| GET | `/api/products` | Danh sách sản phẩm có tìm kiếm/lọc/phân trang |
| GET | `/api/products/:id` | Chi tiết sản phẩm theo id |
| GET | `/api/categories` | Danh mục đang hoạt động |
| GET | `/api/orders/:code/status` | Trạng thái cơ bản của đơn theo mã |

Query của `/api/products`:

- `q`: từ khóa.
- `category`: slug danh mục.
- `brand`: thương hiệu.
- `minPrice`, `maxPrice`: khoảng giá.
- `sort`: `newest`, `best_selling`, `price_asc`, `price_desc`, `name_asc`.
- `page`, `limit`: phân trang, limit tối đa 50.

## API quản trị

`GET /api/admin/summary` yêu cầu session admin và trả số liệu đơn hàng, doanh thu theo tháng, sản phẩm bán chạy.

Postman phải lưu cookie session. Có thể gửi `POST /auth/dang-nhap` bằng dạng form hoặc đăng nhập trên trình duyệt và dùng công cụ đồng bộ cookie; trong demo đơn giản, phần API quản trị có thể kiểm tra trực tiếp trên trình duyệt sau khi đăng nhập.
