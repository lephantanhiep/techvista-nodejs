-- =============================================================
-- MODULE HỒ NHẬT MINH - GIỎ HÀNG, YÊU THÍCH VÀ COUPON CÁ NHÂN
-- Chạy file này trên database techvista_db đã tồn tại.
-- Không chạy lại schema.sql để tránh mất dữ liệu đang test.
-- =============================================================
USE techvista_db;

ALTER TABLE coupons
  ADD COLUMN IF NOT EXISTS per_user_limit INT NULL
  AFTER usage_limit;

CREATE TABLE IF NOT EXISTS coupon_usages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  coupon_id INT NOT NULL,
  user_id INT NOT NULL,
  order_id INT NOT NULL,
  status ENUM('used','cancelled') NOT NULL DEFAULT 'used',
  used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_at DATETIME NULL,
  UNIQUE KEY uq_coupon_usage_order(order_id),
  CONSTRAINT fk_coupon_usage_coupon FOREIGN KEY(coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
  CONSTRAINT fk_coupon_usage_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_coupon_usage_order FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_coupon_usage_user(coupon_id, user_id, status)
) ENGINE=InnoDB;

-- Mỗi khách mặc định chỉ dùng TECH10/TV200K một lần, FREESHIP hai lần.
UPDATE coupons SET per_user_limit = 1 WHERE code IN ('TECH10', 'TV200K') AND per_user_limit IS NULL;
UPDATE coupons SET per_user_limit = 2 WHERE code = 'FREESHIP' AND per_user_limit IS NULL;

-- Ghi nhận các đơn cũ đã dùng coupon để giới hạn theo tài khoản hoạt động đúng.
INSERT IGNORE INTO coupon_usages(coupon_id, user_id, order_id, status, used_at, cancelled_at)
SELECT
  o.coupon_id,
  o.user_id,
  o.id,
  IF(o.status = 'cancelled', 'cancelled', 'used'),
  o.created_at,
  IF(o.status = 'cancelled', o.updated_at, NULL)
FROM orders o
WHERE o.coupon_id IS NOT NULL;
