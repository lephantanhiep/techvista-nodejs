-- =============================================================
-- MODULE NGUYỄN HOÀNG NAM - BẢO MẬT TÀI KHOẢN VÀ LỊCH SỬ ĐĂNG NHẬP
-- Chạy file này một lần trên database techvista_db đang dùng.
-- Không cần chạy lại schema.sql hoặc seed.sql.
-- =============================================================
USE techvista_db;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS failed_login_attempts INT NOT NULL DEFAULT 0 AFTER status,
  ADD COLUMN IF NOT EXISTS locked_until DATETIME NULL AFTER failed_login_attempts,
  ADD COLUMN IF NOT EXISTS last_login_ip VARCHAR(64) NULL AFTER last_login_at,
  ADD COLUMN IF NOT EXISTS password_changed_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP AFTER last_login_ip;

CREATE TABLE IF NOT EXISTS login_activity (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  email VARCHAR(150) NOT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(500) NULL,
  status ENUM('success','failed','blocked','logout','password_changed','registered') NOT NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_login_activity_user
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS idx_login_activity_user_time
  ON login_activity(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_login_activity_email_time
  ON login_activity(email, created_at);

UPDATE users
SET password_changed_at = COALESCE(password_changed_at, created_at)
WHERE password_changed_at IS NULL;
