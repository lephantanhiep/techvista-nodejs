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

  /**
   * Thêm sản phẩm vào giỏ trên một connection có sẵn.
   * Hàm này được tách riêng để module yêu thích có thể chuyển sản phẩm
   * vào giỏ trong cùng một transaction, tránh trạng thái thêm thành công
   * nhưng xóa yêu thích thất bại (hoặc ngược lại).
   */
  static async addWithConnection(connection, userId, productId, quantity = 1) {
    const cartId = await this.getOrCreate(userId, connection);
    const [products] = await connection.execute(
      "SELECT id, name, stock, status FROM products WHERE id = ? FOR UPDATE",
      [productId]
    );
    const product = products[0];
    if (!product || product.status !== 'active') {
      throw new Error('Sản phẩm không còn kinh doanh.');
    }
    if (Number(product.stock) < 1) throw new Error(`${product.name} đã hết hàng.`);

    const [items] = await connection.execute(
      'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? FOR UPDATE',
      [cartId, productId]
    );
    const newQuantity = Number(items[0]?.quantity || 0) + Number(quantity);
    if (newQuantity > Number(product.stock)) {
      throw new Error(`${product.name} chỉ còn ${product.stock} sản phẩm.`);
    }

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
  }

  static async add(userId, productId, quantity = 1) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await this.addWithConnection(connection, userId, productId, quantity);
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
      SELECT ci.id, p.name, p.stock, p.status
      FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      JOIN products p ON p.id = ci.product_id
      WHERE ci.id = ? AND c.user_id = ?
    `, [itemId, userId]);
    const item = rows[0];
    if (!item) throw new Error('Không tìm thấy sản phẩm trong giỏ.');
    if (item.status !== 'active' || Number(item.stock) < 1) {
      throw new Error(`${item.name} hiện không thể mua.`);
    }
    if (quantity > Number(item.stock)) throw new Error(`${item.name} chỉ còn ${item.stock} sản phẩm.`);
    await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);
  }

  static async remove(userId, itemId) {
    await pool.execute(`
      DELETE ci FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      WHERE ci.id = ? AND c.user_id = ?
    `, [itemId, userId]);
  }

  /**
   * Đồng bộ giỏ với tồn kho hiện tại.
   * - Xóa sản phẩm đã ngừng bán hoặc hết hàng.
   * - Giảm số lượng về mức tồn kho thực tế nếu tồn kho vừa thay đổi.
   * Kết quả được trả về để controller thông báo rõ cho khách hàng.
   */
  static async repair(userId) {
    const connection = await pool.getConnection();
    const result = { removed: [], adjusted: [] };
    try {
      await connection.beginTransaction();
      const [items] = await connection.execute(`
        SELECT ci.id, ci.quantity, p.name, p.stock, p.status
        FROM carts c
        JOIN cart_items ci ON ci.cart_id = c.id
        JOIN products p ON p.id = ci.product_id
        WHERE c.user_id = ?
        FOR UPDATE
      `, [userId]);

      for (const item of items) {
        if (item.status !== 'active' || Number(item.stock) < 1) {
          await connection.execute('DELETE FROM cart_items WHERE id = ?', [item.id]);
          result.removed.push(item.name);
          continue;
        }
        if (Number(item.quantity) > Number(item.stock)) {
          await connection.execute(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [item.stock, item.id]
          );
          result.adjusted.push({ name: item.name, quantity: Number(item.stock) });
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

  static async clear(userId, connection = pool) {
    await connection.execute(`
      DELETE ci FROM cart_items ci
      JOIN carts c ON c.id = ci.cart_id
      WHERE c.user_id = ?
    `, [userId]);
  }
}

module.exports = CartModel;
