const { pool } = require('../config/database');
const CartModel = require('./CartModel');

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

  /** Chuyển một sản phẩm yêu thích vào giỏ trong cùng transaction. */
  static async moveToCart(userId, productId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(`
        SELECT w.id, p.name
        FROM wishlists w
        JOIN products p ON p.id = w.product_id
        WHERE w.user_id = ? AND w.product_id = ?
        FOR UPDATE
      `, [userId, productId]);
      const wishedItem = rows[0];
      if (!wishedItem) throw new Error('Sản phẩm không còn trong danh sách yêu thích.');

      await CartModel.addWithConnection(connection, userId, productId, 1);
      await connection.execute('DELETE FROM wishlists WHERE id = ?', [wishedItem.id]);
      await connection.commit();
      return wishedItem.name;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Chuyển toàn bộ sản phẩm có thể mua vào giỏ.
   * Sản phẩm hết hàng/ngừng bán được giữ lại trong yêu thích để khách theo dõi.
   */
  static async moveAllToCart(userId) {
    const connection = await pool.getConnection();
    const result = { moved: [], skipped: [] };
    try {
      await connection.beginTransaction();
      const [items] = await connection.execute(`
        SELECT w.id AS wishlist_id, w.product_id, p.name, p.stock, p.status
        FROM wishlists w
        JOIN products p ON p.id = w.product_id
        WHERE w.user_id = ?
        ORDER BY w.created_at ASC
        FOR UPDATE
      `, [userId]);

      for (const item of items) {
        if (item.status !== 'active' || Number(item.stock) < 1) {
          result.skipped.push(item.name);
          continue;
        }
        try {
          await CartModel.addWithConnection(connection, userId, item.product_id, 1);
          await connection.execute('DELETE FROM wishlists WHERE id = ?', [item.wishlist_id]);
          result.moved.push(item.name);
        } catch (error) {
          // Giữ sản phẩm trong yêu thích nếu giỏ đã đạt đúng mức tồn kho.
          result.skipped.push(item.name);
        }
      }

      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

module.exports = WishlistModel;
