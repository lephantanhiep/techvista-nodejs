const { pool } = require('../config/database');

class CouponModel {
  static async findValidByCode(code) {
    const [rows] = await pool.execute(`
      SELECT * FROM coupons
      WHERE UPPER(code) = UPPER(?)
        AND status = 'active'
        AND NOW() BETWEEN start_at AND end_at
        AND (usage_limit IS NULL OR used_count < usage_limit)
      LIMIT 1
    `, [code]);
    return rows[0] || null;
  }

  static async list() {
    const [rows] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM coupons WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create(data) {
    const [result] = await pool.execute(`
      INSERT INTO coupons(
        code, name, discount_type, discount_value, min_order_amount,
        max_discount_amount, usage_limit, start_at, end_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      String(data.code).toUpperCase(), data.name, data.discountType,
      data.discountValue, data.minOrderAmount || 0,
      data.maxDiscountAmount || null, data.usageLimit || null,
      data.startAt, data.endAt, data.status || 'active'
    ]);
    return result.insertId;
  }

  static async update(id, data) {
    await pool.execute(`
      UPDATE coupons SET code = ?, name = ?, discount_type = ?, discount_value = ?,
        min_order_amount = ?, max_discount_amount = ?, usage_limit = ?,
        start_at = ?, end_at = ?, status = ?
      WHERE id = ?
    `, [
      String(data.code).toUpperCase(), data.name, data.discountType,
      data.discountValue, data.minOrderAmount || 0,
      data.maxDiscountAmount || null, data.usageLimit || null,
      data.startAt, data.endAt, data.status || 'active', id
    ]);
  }

  static async delete(id) {
    await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
  }
}

module.exports = CouponModel;
