const { pool } = require('../config/database');

class ContactModel {
  static async create(data) {
    const [result] = await pool.execute(`
      INSERT INTO contact_messages(full_name, email, phone, subject, message)
      VALUES (?, ?, ?, ?, ?)
    `, [data.fullName, data.email, data.phone || null, data.subject, data.message]);
    return result.insertId;
  }

  static async list({ status = '' } = {}) {
    let sql = 'SELECT * FROM contact_messages WHERE 1 = 1';
    const params = [];
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async update(id, status, adminNote) {
    await pool.execute(
      'UPDATE contact_messages SET status = ?, admin_note = ? WHERE id = ?',
      [status, adminNote || null, id]
    );
  }
}

module.exports = ContactModel;
