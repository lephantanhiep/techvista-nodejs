-- =============================================================
-- MODULE TRỊNH TỐ UYÊN - ĐÁNH GIÁ MUA HÀNG XÁC THỰC
-- Chạy file này trên database techvista_db đã tồn tại.
-- =============================================================
USE techvista_db;

ALTER TABLE product_reviews
  ADD COLUMN IF NOT EXISTS verified_purchase TINYINT(1) NOT NULL DEFAULT 0
  AFTER status;

CREATE INDEX IF NOT EXISTS idx_review_verified
  ON product_reviews(verified_purchase, status);

-- Đánh dấu đánh giá của khách Demo cho sản phẩm trong đơn đã hoàn thành.
UPDATE product_reviews r
JOIN orders o ON o.user_id = r.user_id AND o.status = 'completed'
JOIN order_details od ON od.order_id = o.id AND od.product_id = r.product_id
SET r.verified_purchase = 1;
