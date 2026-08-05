const { pool } = require('../config/database');

class UserModel {
  static async create({ fullName, email, passwordHash, phone = null, address = null }) {
    const [result] = await pool.execute(
      `INSERT INTO users(full_name, email, password_hash, phone, address, password_changed_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [fullName, email.toLowerCase(), passwordHash, phone, address]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [String(email).toLowerCase()]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, address, avatar_url, role, status,
              failed_login_attempts, locked_until, last_login_at, last_login_ip,
              password_changed_at, created_at, updated_at
       FROM users WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async getWithPassword(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async updateProfile(id, data) {
    await pool.execute(
      `UPDATE users SET full_name = ?, phone = ?, address = ?, avatar_url = ? WHERE id = ?`,
      [data.fullName, data.phone || null, data.address || null, data.avatarUrl || null, id]
    );
  }

  static async updatePassword(id, passwordHash) {
    await pool.execute(
      `UPDATE users
       SET password_hash = ?, password_changed_at = NOW(),
           failed_login_attempts = 0, locked_until = NULL
       WHERE id = ?`,
      [passwordHash, id]
    );
  }

  static async updateLastLogin(id, ipAddress = null) {
    await pool.execute(
      `UPDATE users
       SET last_login_at = NOW(), last_login_ip = ?,
           failed_login_attempts = 0, locked_until = NULL
       WHERE id = ?`,
      [ipAddress, id]
    );
  }

  /**
   * Tăng số lần đăng nhập sai. Khi đủ giới hạn, tài khoản bị khóa tạm thời.
   * Cơ chế này tách biệt với status='blocked' do quản trị viên thiết lập.
   */
  static async registerFailedLogin(id, maxAttempts = 5, lockMinutes = 15) {
    await pool.execute(
      `UPDATE users
       SET failed_login_attempts = failed_login_attempts + 1,
           locked_until = CASE
             WHEN failed_login_attempts + 1 >= ? THEN DATE_ADD(NOW(), INTERVAL ? MINUTE)
             ELSE locked_until
           END
       WHERE id = ?`,
      [maxAttempts, lockMinutes, id]
    );

    const [rows] = await pool.execute(
      `SELECT failed_login_attempts, locked_until
       FROM users WHERE id = ?`,
      [id]
    );
    return rows[0] || { failed_login_attempts: 0, locked_until: null };
  }

  static async clearExpiredLock(id) {
    await pool.execute(
      `UPDATE users
       SET failed_login_attempts = 0, locked_until = NULL
       WHERE id = ? AND locked_until IS NOT NULL AND locked_until <= NOW()`,
      [id]
    );
  }

  static async unlockLogin(id) {
    await pool.execute(
      `UPDATE users
       SET failed_login_attempts = 0, locked_until = NULL
       WHERE id = ?`,
      [id]
    );
  }

  static async getSecuritySummary(id) {
    const [rows] = await pool.execute(
      `SELECT id, email, status, failed_login_attempts, locked_until,
              last_login_at, last_login_ip, password_changed_at
       FROM users WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async recordLoginActivity({
    userId = null,
    email,
    ipAddress = null,
    userAgent = null,
    status,
    note = null
  }) {
    await pool.execute(
      `INSERT INTO login_activity
       (user_id, email, ip_address, user_agent, status, note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, String(email || '').toLowerCase(), ipAddress, userAgent, status, note]
    );
  }

  static async listLoginActivity(userId, limit = 12) {
    const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 50);
    const [rows] = await pool.query(
      `SELECT id, email, ip_address, user_agent, status, note, created_at
       FROM login_activity
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ${safeLimit}`,
      [userId]
    );
    return rows;
  }

  static async list({ q = '', status = '', role = '' } = {}) {
    let sql = `SELECT id, full_name, email, phone, role, status,
                      failed_login_attempts, locked_until,
                      last_login_at, last_login_ip, created_at
               FROM users WHERE 1 = 1`;
    const params = [];
    if (q) {
      sql += ' AND (full_name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async setStatus(id, status) {
    await pool.execute('UPDATE users SET status = ? WHERE id = ?', [status, id]);
  }

  static async setRole(id, role) {
    await pool.execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  }

  static async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM users');
    return Number(rows[0].total);
  }
}

module.exports = UserModel;
