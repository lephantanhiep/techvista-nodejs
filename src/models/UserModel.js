const { pool } = require('../config/database');

class UserModel {
  static async create({ fullName, email, passwordHash, phone = null, address = null }) {
    const [result] = await pool.execute(
      `INSERT INTO users(full_name, email, password_hash, phone, address)
       VALUES (?, ?, ?, ?, ?)`,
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
              last_login_at, created_at, updated_at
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
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
  }

  static async updateLastLogin(id) {
    await pool.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [id]);
  }

  static async list({ q = '', status = '', role = '' } = {}) {
    let sql = `SELECT id, full_name, email, phone, role, status, last_login_at, created_at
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
