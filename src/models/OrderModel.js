const { pool } = require('../config/database');
const CartModel = require('./CartModel');
const {
  generateOrderCode,
  calculateShippingFee,
  calculateCouponDiscount,
  toPositiveInt
} = require('../utils/helpers');

class OrderModel {
  /**
   * Tạo đơn hàng bằng transaction để đảm bảo tính toàn vẹn:
   * 1) Khóa sản phẩm cần mua.
   * 2) Kiểm tra tồn kho.
   * 3) Tạo orders và order_details.
   * 4) Trừ tồn kho, tăng lượt bán, xóa giỏ hàng.
   * Bất kỳ bước nào lỗi thì toàn bộ thao tác được rollback.
   */
  static async createFromCart(userId, checkoutData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [items] = await connection.execute(`
        SELECT ci.product_id, ci.quantity, p.name, p.sku, p.price, p.stock, p.status
        FROM carts c
        JOIN cart_items ci ON ci.cart_id = c.id
        JOIN products p ON p.id = ci.product_id
        WHERE c.user_id = ?
        FOR UPDATE
      `, [userId]);

      if (!items.length) throw new Error('Giỏ hàng đang trống.');
      for (const item of items) {
        if (item.status !== 'active') throw new Error(`${item.name} đã ngừng kinh doanh.`);
        if (Number(item.quantity) > Number(item.stock)) {
          throw new Error(`${item.name} chỉ còn ${item.stock} sản phẩm.`);
        }
      }

      const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity), 0
      );
      let coupon = null;
      if (checkoutData.couponCode) {
        const [couponRows] = await connection.execute(`
          SELECT * FROM coupons
          WHERE UPPER(code) = UPPER(?)
            AND status = 'active'
            AND NOW() BETWEEN start_at AND end_at
            AND (usage_limit IS NULL OR used_count < usage_limit)
          LIMIT 1
          FOR UPDATE
        `, [checkoutData.couponCode]);
        coupon = couponRows[0] || null;
        if (!coupon) throw new Error('Mã giảm giá không hợp lệ hoặc đã hết hạn.');
        if (subtotal < Number(coupon.min_order_amount || 0)) {
          throw new Error(`Đơn hàng phải đạt tối thiểu ${Number(coupon.min_order_amount).toLocaleString('vi-VN')} đồng để dùng mã này.`);
        }
      }

      const discount = calculateCouponDiscount(coupon, subtotal);
      const shippingFee = calculateShippingFee(subtotal - discount);
      const total = Math.max(0, subtotal - discount + shippingFee);
      const orderCode = generateOrderCode();

      const [orderResult] = await connection.execute(`
        INSERT INTO orders(
          order_code, user_id, coupon_id, receiver_name, receiver_phone,
          shipping_address, note, payment_method, subtotal_amount,
          discount_amount, shipping_fee, total_amount, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `, [
        orderCode, userId, coupon?.id || null, checkoutData.receiverName,
        checkoutData.receiverPhone, checkoutData.shippingAddress,
        checkoutData.note || null, checkoutData.paymentMethod || 'cod',
        subtotal, discount, shippingFee, total
      ]);

      for (const item of items) {
        const itemSubtotal = Number(item.price) * Number(item.quantity);
        await connection.execute(`
          INSERT INTO order_details(
            order_id, product_id, product_name, product_sku,
            unit_price, quantity, subtotal
          ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
          orderResult.insertId, item.product_id, item.name, item.sku,
          item.price, item.quantity, itemSubtotal
        ]);
        await connection.execute(`
          UPDATE products
          SET stock = stock - ?, sold_count = sold_count + ?
          WHERE id = ?
        `, [item.quantity, item.quantity, item.product_id]);
      }

      if (coupon) {
        await connection.execute(
          'UPDATE coupons SET used_count = used_count + 1 WHERE id = ?',
          [coupon.id]
        );
      }
      await CartModel.clear(userId, connection);
      await connection.commit();
      return orderCode;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async listByUser(userId) {
    const [rows] = await pool.execute(`
      SELECT o.*, COUNT(od.id) AS line_count, SUM(od.quantity) AS item_count
      FROM orders o
      LEFT JOIN order_details od ON od.order_id = o.id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `, [userId]);
    return rows;
  }

  static async findByCode(orderCode, userId = null) {
    const params = [orderCode];
    let userCondition = '';
    if (userId) {
      userCondition = ' AND o.user_id = ?';
      params.push(userId);
    }
    const [orders] = await pool.execute(`
      SELECT o.*, u.full_name AS customer_name, u.email AS customer_email,
             c.code AS coupon_code
      FROM orders o
      JOIN users u ON u.id = o.user_id
      LEFT JOIN coupons c ON c.id = o.coupon_id
      WHERE o.order_code = ? ${userCondition}
      LIMIT 1
    `, params);
    if (!orders[0]) return null;
    const [details] = await pool.execute(
      'SELECT * FROM order_details WHERE order_id = ? ORDER BY id',
      [orders[0].id]
    );
    return { ...orders[0], details };
  }

  static async list({ status = '', q = '', limit = 500 } = {}) {
    const params = [];
    let sql = `
      SELECT o.*, u.full_name AS customer_name, u.email AS customer_email,
             COUNT(od.id) AS line_count, SUM(od.quantity) AS item_count
      FROM orders o
      JOIN users u ON u.id = o.user_id
      LEFT JOIN order_details od ON od.order_id = o.id
      WHERE 1 = 1`;
    if (status) {
      sql += ' AND o.status = ?';
      params.push(status);
    }
    if (q) {
      sql += ' AND (o.order_code LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const safeLimit = toPositiveInt(limit, 500, 1000);
    sql += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ${safeLimit}`;
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async updateStatus(id, status) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [orders] = await connection.execute(
        'SELECT id, status, payment_method, coupon_id FROM orders WHERE id = ? FOR UPDATE',
        [id]
      );
      const order = orders[0];
      if (!order) throw new Error('Không tìm thấy đơn hàng.');

      const allowedTransitions = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['shipping', 'cancelled'],
        shipping: ['completed'],
        completed: [],
        cancelled: []
      };
      if (!allowedTransitions[order.status]?.includes(status)) {
        throw new Error(`Không thể chuyển từ ${order.status} sang ${status}.`);
      }

      if (status === 'cancelled') {
        const [details] = await connection.execute(
          'SELECT product_id, quantity FROM order_details WHERE order_id = ?', [id]
        );
        for (const detail of details) {
          if (detail.product_id) {
            await connection.execute(`
              UPDATE products
              SET stock = stock + ?, sold_count = GREATEST(0, sold_count - ?)
              WHERE id = ?
            `, [detail.quantity, detail.quantity, detail.product_id]);
          }
        }
        if (order.coupon_id) {
          await connection.execute(
            'UPDATE coupons SET used_count = GREATEST(0, used_count - 1) WHERE id = ?',
            [order.coupon_id]
          );
        }
      }

      const paymentStatus = status === 'completed' && order.payment_method === 'cod'
        ? 'paid'
        : null;
      if (paymentStatus) {
        await connection.execute(
          'UPDATE orders SET status = ?, payment_status = ? WHERE id = ?',
          [status, paymentStatus, id]
        );
      } else {
        await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async cancelByUser(orderCode, userId, reason) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [orders] = await connection.execute(`
        SELECT id, status, coupon_id FROM orders
        WHERE order_code = ? AND user_id = ? FOR UPDATE
      `, [orderCode, userId]);
      const order = orders[0];
      if (!order) throw new Error('Không tìm thấy đơn hàng.');
      if (!['pending', 'confirmed'].includes(order.status)) {
        throw new Error('Đơn hàng đã được giao vận nên không thể hủy trực tuyến.');
      }
      const [details] = await connection.execute(
        'SELECT product_id, quantity FROM order_details WHERE order_id = ?', [order.id]
      );
      for (const detail of details) {
        if (detail.product_id) {
          await connection.execute(`
            UPDATE products
            SET stock = stock + ?, sold_count = GREATEST(0, sold_count - ?)
            WHERE id = ?
          `, [detail.quantity, detail.quantity, detail.product_id]);
        }
      }
      if (order.coupon_id) {
        await connection.execute(
          'UPDATE coupons SET used_count = GREATEST(0, used_count - 1) WHERE id = ?',
          [order.coupon_id]
        );
      }
      await connection.execute(`
        UPDATE orders SET status = 'cancelled', cancel_reason = ? WHERE id = ?
      `, [reason || 'Khách hàng yêu cầu hủy', order.id]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async dashboard() {
    const [rows] = await pool.query(`
      SELECT COUNT(*) AS total_orders,
             SUM(status = 'pending') AS pending_orders,
             SUM(status = 'shipping') AS shipping_orders,
             SUM(status = 'completed') AS completed_orders,
             COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) AS revenue
      FROM orders
    `);
    return rows[0];
  }

  static async recent(limit = 8) {
    const safeLimit = toPositiveInt(limit, 8, 30);
    const [rows] = await pool.query(`
      SELECT o.*, u.full_name AS customer_name
      FROM orders o JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC LIMIT ${safeLimit}
    `);
    return rows;
  }

  static async monthlyRevenue(months = 6) {
    const safeMonths = toPositiveInt(months, 6, 24);
    const [rows] = await pool.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS month_key,
             DATE_FORMAT(created_at, '%m/%Y') AS month_label,
             COUNT(*) AS order_count,
             SUM(total_amount) AS revenue
      FROM orders
      WHERE status = 'completed'
        AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL ${safeMonths} MONTH)
      GROUP BY month_key, month_label
      ORDER BY month_key ASC
    `);
    return rows;
  }

  static async topProducts(limit = 5) {
    const safeLimit = toPositiveInt(limit, 5, 20);
    const [rows] = await pool.query(`
      SELECT p.name, p.sku, SUM(od.quantity) AS quantity_sold,
             SUM(od.subtotal) AS sales_amount
      FROM order_details od
      JOIN orders o ON o.id = od.order_id AND o.status = 'completed'
      LEFT JOIN products p ON p.id = od.product_id
      GROUP BY od.product_id, p.name, p.sku
      ORDER BY quantity_sold DESC
      LIMIT ${safeLimit}
    `);
    return rows;
  }
}

module.exports = OrderModel;
