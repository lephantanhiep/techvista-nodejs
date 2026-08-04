const { pool } = require('../config/database');

class WishlistModel {
  static async list(userId) {
    const [rows] = await pool.execute(`
      SELECT w.id AS wishlist_id, w.created_at AS wished_at, p.*, c.name AS category_name,
             c.slug AS category_slug,
             COALESCE(AVG(CASE WHEN r.status = 'approved' THEN r.rating END), 0) AS average_rating,
             COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) AS review_count
      FROM wishlists w
      JOIN products p ON p.id = w.product_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_reviews r ON r.product_id = p.id
      WHERE w.user_id = ?
      GROUP BY w.id, p.id
      ORDER BY w.created_at DESC
    `, [userId]);
    return rows;
  }

  static async productIds(userId) {
    const [rows] = await pool.execute('SELECT product_id FROM wishlists WHERE user_id = ?', [userId]);
    return rows.map((row) => Number(row.product_id));
  }

  static async toggle(userId, productId) {
    const [rows] = await pool.execute(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    if (rows[0]) {
      await pool.execute('DELETE FROM wishlists WHERE id = ?', [rows[0].id]);
      return false;
    }
    await pool.execute(
      'INSERT INTO wishlists(user_id, product_id) VALUES (?, ?)',
      [userId, productId]
    );
    return true;
  }
}

module.exports = WishlistModel;
