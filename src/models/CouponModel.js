const { pool } = require('../config/database');

class CouponModel {
  /**
   * Tìm coupon hợp lệ theo cả giới hạn toàn hệ thống và giới hạn của từng khách.
   * Khi truyền connection transaction, có thể khóa dòng coupon trước khi tạo đơn.
   */
  static async findValidByCode(code, userId = null, connection = pool, lock = false) {
    const [rows] = await connection.execute(`
      SELECT * FROM coupons
      WHERE UPPER(code) = UPPER(?)
        AND status = 'active'
        AND NOW() BETWEEN start_at AND end_at
        AND (usage_limit IS NULL OR used_count < usage_limit)
      LIMIT 1${lock ? ' FOR UPDATE' : ''}
    `, [String(code || '').trim()]);
    const coupon = rows[0] || null;
    if (!coupon || !userId || !coupon.per_user_limit) return coupon;

    const [usageRows] = await connection.execute(`
      SELECT COUNT(*) AS used_count
      FROM coupon_usages
      WHERE coupon_id = ? AND user_id = ? AND status = 'used'
    `, [coupon.id, userId]);
    coupon.user_used_count = Number(usageRows[0].used_count || 0);
    coupon.remaining_user_uses = Math.max(
      0,
      Number(coupon.per_user_limit) - coupon.user_used_count
    );
    return coupon.user_used_count >= Number(coupon.per_user_limit) ? null : coupon;
  }

  /** Danh sách mã đang hoạt động kèm trạng thái đủ điều kiện của riêng khách hàng. */
  static async listAvailableForUser(userId, subtotal = 0) {
    const [rows] = await pool.execute(`
      SELECT c.*,
             COALESCE(cu.user_used_count, 0) AS user_used_count
      FROM coupons c
      LEFT JOIN (
        SELECT coupon_id, COUNT(*) AS user_used_count
        FROM coupon_usages
        WHERE user_id = ? AND status = 'used'
        GROUP BY coupon_id
      ) cu ON cu.coupon_id = c.id
      WHERE c.status = 'active'
        AND NOW() BETWEEN c.start_at AND c.end_at
        AND (c.usage_limit IS NULL OR c.used_count < c.usage_limit)
      ORDER BY c.min_order_amount ASC, c.discount_value DESC
    `, [userId]);

    const amount = Number(subtotal || 0);
    return rows.map((coupon) => {
      const userLimitReached = coupon.per_user_limit
        ? Number(coupon.user_used_count) >= Number(coupon.per_user_limit)
        : false;
      const amountNeeded = Math.max(0, Number(coupon.min_order_amount || 0) - amount);
      return {
        ...coupon,
        amount_needed: amountNeeded,
        user_limit_reached: userLimitReached,
        is_eligible: amountNeeded === 0 && !userLimitReached,
        remaining_user_uses: coupon.per_user_limit
          ? Math.max(0, Number(coupon.per_user_limit) - Number(coupon.user_used_count))
          : null
      };
    });
  }

  static async recordUsage(connection, { couponId, userId, orderId }) {
    await connection.execute(`
      INSERT INTO coupon_usages(coupon_id, user_id, order_id, status)
      VALUES (?, ?, ?, 'used')
    `, [couponId, userId, orderId]);
  }

  static async cancelUsage(connection, orderId) {
    await connection.execute(`
      UPDATE coupon_usages
      SET status = 'cancelled', cancelled_at = NOW()
      WHERE order_id = ? AND status = 'used'
    `, [orderId]);
  }

  static async list() {
    const [rows] = await pool.query(`
      SELECT c.*,
             COUNT(DISTINCT CASE WHEN cu.status = 'used' THEN cu.id END) AS tracked_used_count,
             COUNT(DISTINCT CASE WHEN cu.status = 'used' THEN cu.user_id END) AS unique_user_count
      FROM coupons c
      LEFT JOIN coupon_usages cu ON cu.coupon_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);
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
        max_discount_amount, usage_limit, per_user_limit, start_at, end_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      String(data.code).toUpperCase(), data.name, data.discountType,
      data.discountValue, data.minOrderAmount || 0,
      data.maxDiscountAmount || null, data.usageLimit || null,
      data.perUserLimit || null, data.startAt, data.endAt,
      data.status || 'active'
    ]);
    return result.insertId;
  }

  static async update(id, data) {
    await pool.execute(`
      UPDATE coupons SET code = ?, name = ?, discount_type = ?, discount_value = ?,
        min_order_amount = ?, max_discount_amount = ?, usage_limit = ?,
        per_user_limit = ?, start_at = ?, end_at = ?, status = ?
      WHERE id = ?
    `, [
      String(data.code).toUpperCase(), data.name, data.discountType,
      data.discountValue, data.minOrderAmount || 0,
      data.maxDiscountAmount || null, data.usageLimit || null,
      data.perUserLimit || null, data.startAt, data.endAt,
      data.status || 'active', id
    ]);
  }

  static async delete(id) {
    await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
  }
}

module.exports = CouponModel;
