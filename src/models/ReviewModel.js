const { pool } = require('../config/database');

class ReviewModel {
  static async approvedByProduct(productId) {
    const [rows] = await pool.execute(`
      SELECT r.*, u.full_name
      FROM product_reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.product_id = ? AND r.status = 'approved'
      ORDER BY r.created_at DESC
    `, [productId]);
    return rows;
  }

  static async upsert(userId, productId, rating, comment) {
    await pool.execute(`
      INSERT INTO product_reviews(user_id, product_id, rating, comment, status)
      VALUES (?, ?, ?, ?, 'pending')
      ON DUPLICATE KEY UPDATE
        rating = VALUES(rating), comment = VALUES(comment), status = 'pending', updated_at = NOW()
    `, [userId, productId, rating, comment]);
  }

  static async list({ status = '' } = {}) {
    let sql = `
      SELECT r.*, u.full_name, u.email, p.name AS product_name, p.slug AS product_slug
      FROM product_reviews r
      JOIN users u ON u.id = r.user_id
      JOIN products p ON p.id = r.product_id
      WHERE 1 = 1`;
    const params = [];
    if (status) {
      sql += ' AND r.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY r.created_at DESC';
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async updateStatus(id, status) {
    await pool.execute('UPDATE product_reviews SET status = ? WHERE id = ?', [status, id]);
  }
}

module.exports = ReviewModel;
