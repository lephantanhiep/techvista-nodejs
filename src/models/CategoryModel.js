const { pool } = require('../config/database');

class CategoryModel {
  static async all({ activeOnly = false } = {}) {
    const where = activeOnly ? "WHERE c.status = 'active'" : '';
    const [rows] = await pool.query(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      ${where}
      GROUP BY c.id
      ORDER BY c.name ASC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create(data) {
    const [result] = await pool.execute(
      `INSERT INTO categories(name, slug, description, icon, status)
       VALUES (?, ?, ?, ?, ?)`,
      [data.name, data.slug, data.description || null, data.icon || '📦', data.status || 'active']
    );
    return result.insertId;
  }

  static async update(id, data) {
    await pool.execute(
      `UPDATE categories
       SET name = ?, slug = ?, description = ?, icon = ?, status = ?
       WHERE id = ?`,
      [data.name, data.slug, data.description || null, data.icon || '📦', data.status || 'active', id]
    );
  }

  static async delete(id) {
    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
  }
}

module.exports = CategoryModel;
