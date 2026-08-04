const { pool } = require('../config/database');

class CartModel {
  static async getOrCreate(userId, connection = pool) {
    const [existing] = await connection.execute('SELECT id FROM carts WHERE user_id = ?', [userId]);
    if (existing[0]) return existing[0].id;
    const [result] = await connection.execute('INSERT INTO carts(user_id) VALUES (?)', [userId]);
    return result.insertId;
  }

  static async getItems(userId) {
    const [rows] = await pool.execute(`
      SELECT ci.id AS cart_item_id, ci.quantity, p.id AS product_id, p.name, p.slug,
             p.sku, p.price, p.original_price, p.stock, p.image_url, p.status,
             (ci.quantity * p.price) AS subtotal
      FROM carts c
      JOIN cart_items ci ON ci.cart_id = c.id
      JOIN products p ON p.id = ci.product_id
      WHERE c.user_id = ?
      ORDER BY ci.created_at DESC
    `, [userId]);
    return rows;
  }

  static async summary(userId) {
    const [rows] = await pool.execute(`
      SELECT COALESCE(SUM(ci.quantity), 0) AS total_quantity,
             COALESCE(SUM(ci.quantity * p.price), 0) AS subtotal
      FROM carts c
      LEFT JOIN cart_items ci ON ci.cart_id = c.id
      LEFT JOIN products p ON p.id = ci.product_id
      WHERE c.user_id = ?
    `, [userId]);
    return {
      totalQuantity: Number(rows[0].total_quantity || 0),
      subtotal: Number(rows[0].subtotal || 0)
    };
  }

  static async add(userId, productId, quantity = 1) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const cartId = await this.getOrCreate(userId, connection);
      const [products] = await connection.execute(
        "SELECT id, stock, status FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = products[0];
      if (!product || product.status !== 'active') throw new Error('Sản phẩm không còn kinh doanh.');

      const [items] = await connection.execute(
        'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
        [cartId, productId]
      );
      const newQuantity = Number(items[0]?.quantity || 0) + Number(quantity);
      if (newQuantity > Number(product.stock)) throw new Error('Số lượng vượt quá tồn kho.');

      if (items[0]) {
        await connection.execute(
          'UPDATE cart_items SET quantity = ? WHERE id = ?',
          [newQuantity, items[0].id]
        );
      } else {
        await connection.execute(
          'INSERT INTO cart_items(cart_id, product_id, quantity) VALUES (?, ?, ?)',
          [cartId, productId, quantity]
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async update(userId, itemId, quantity) {
    const [rows] = await pool.execute(`
      SELECT ci.id, p.stock
      FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      JOIN products p ON p.id = ci.product_id
      WHERE ci.id = ? AND c.user_id = ?
    `, [itemId, userId]);
    const item = rows[0];
    if (!item) throw new Error('Không tìm thấy sản phẩm trong giỏ.');
    if (quantity > Number(item.stock)) throw new Error('Số lượng vượt quá tồn kho.');
    await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);
  }

  static async remove(userId, itemId) {
    await pool.execute(`
      DELETE ci FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      WHERE ci.id = ? AND c.user_id = ?
    `, [itemId, userId]);
  }

  static async clear(userId, connection = pool) {
    await connection.execute(`
      DELETE ci FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      WHERE c.user_id = ?
    `, [userId]);
  }
}

module.exports = CartModel;
