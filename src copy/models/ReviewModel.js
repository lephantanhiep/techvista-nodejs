const { pool } = require('../config/database');

class ReviewModel {
  static async approvedByProduct(productId) {
    const [rows] = await pool.execute(`
      SELECT r.*, u.full_name
      FROM product_reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.product_id = ? AND r.status = 'approved'
      ORDER BY r.verified_purchase DESC, r.created_at DESC
    `, [productId]);
    return rows;
  }

  /**
   * Thống kê điểm đánh giá để hiển thị số lượng từng mức sao và tỷ lệ phần trăm.
   */
  static async summaryByProduct(productId) {
    const [rows] = await pool.execute(`
      SELECT rating, COUNT(*) AS total
      FROM product_reviews
      WHERE product_id = ? AND status = 'approved'
      GROUP BY rating
      ORDER BY rating DESC
    `, [productId]);

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    rows.forEach((row) => {
      counts[Number(row.rating)] = Number(row.total);
    });
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
    const average = total
      ? Object.entries(counts).reduce((sum, [rating, count]) => sum + Number(rating) * count, 0) / total
      : 0;

    return {
      total,
      average,
      rows: [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count: counts[rating],
        percent: total ? Math.round((counts[rating] * 100) / total) : 0
      }))
    };
  }

  /**
   * Chỉ khách đã có đơn hoàn thành chứa sản phẩm mới được gửi đánh giá xác thực.
   */
  static async hasCompletedPurchase(userId, productId) {
    const [rows] = await pool.execute(`
      SELECT 1
      FROM orders o
      JOIN order_details od ON od.order_id = o.id
      WHERE o.user_id = ?
        AND od.product_id = ?
        AND o.status = 'completed'
      LIMIT 1
    `, [userId, productId]);
    return rows.length > 0;
  }

  static async upsert(userId, productId, rating, comment, verifiedPurchase = true) {
    await pool.execute(`
      INSERT INTO product_reviews(
        user_id, product_id, rating, comment, status, verified_purchase
      ) VALUES (?, ?, ?, ?, 'pending', ?)
      ON DUPLICATE KEY UPDATE
        rating = VALUES(rating),
        comment = VALUES(comment),
        status = 'pending',
        verified_purchase = VALUES(verified_purchase),
        updated_at = NOW()
    `, [userId, productId, rating, comment, verifiedPurchase ? 1 : 0]);
  }

  static async list({ status = '', verified = '', q = '' } = {}) {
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
    if (verified === '1') {
      sql += ' AND r.verified_purchase = 1';
    } else if (verified === '0') {
      sql += ' AND r.verified_purchase = 0';
    }
    if (q) {
      sql += ' AND (u.full_name LIKE ? OR u.email LIKE ? OR p.name LIKE ?)';
      const keyword = `%${q}%`;
      params.push(keyword, keyword, keyword);
    }
    sql += ' ORDER BY r.verified_purchase DESC, r.created_at DESC';
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async updateStatus(id, status) {
    await pool.execute('UPDATE product_reviews SET status = ? WHERE id = ?', [status, id]);
  }
}

module.exports = ReviewModel;
