const { pool } = require('../config/database');
const CartModel = require('./CartModel');
const CouponModel = require('./CouponModel');
const {
  generateOrderCode,
  calculateShippingFee,
  calculateCouponDiscount,
  toPositiveInt
} = require('../utils/helpers');

const STATUS_VALUES = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
const ROLE_VALUES = ['customer', 'admin', 'system'];

function isIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
}

class OrderModel {
  /**
   * Ghi nhận mỗi lần đơn hàng thay đổi trạng thái.
   * Lịch sử này giúp khách hàng và quản trị viên biết ai đã thao tác,
   * chuyển từ trạng thái nào sang trạng thái nào và ghi chú đi kèm.
   */
  static async recordStatusHistory(connection, {
    orderId,
    oldStatus = null,
    newStatus,
    changedByUserId = null,
    changedByRole = 'system',
    note = null
  }) {
    const safeRole = ROLE_VALUES.includes(changedByRole) ? changedByRole : 'system';
    const safeStatus = STATUS_VALUES.includes(newStatus) ? newStatus : 'pending';
    const safeOldStatus = STATUS_VALUES.includes(oldStatus) ? oldStatus : null;
    const safeNote = String(note || '').trim().slice(0, 255) || null;

    await connection.execute(`
      INSERT INTO order_status_history(
        order_id, old_status, new_status, changed_by_user_id,
        changed_by_role, note
      ) VALUES (?, ?, ?, ?, ?, ?)
    `, [orderId, safeOldStatus, safeStatus, changedByUserId, safeRole, safeNote]);
  }

  /**
   * Tạo đơn hàng bằng transaction để đảm bảo tính toàn vẹn:
   * 1) Khóa sản phẩm cần mua.
   * 2) Kiểm tra tồn kho.
   * 3) Tạo orders và order_details.
   * 4) Trừ tồn kho, tăng lượt bán, xóa giỏ hàng.
   * 5) Ghi lịch sử trạng thái ban đầu.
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
        coupon = await CouponModel.findValidByCode(
          checkoutData.couponCode,
          userId,
          connection,
          true
        );
        if (!coupon) {
          throw new Error('Mã giảm giá không hợp lệ, đã hết hạn hoặc đã vượt giới hạn của tài khoản.');
        }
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
        await CouponModel.recordUsage(connection, {
          couponId: coupon.id,
          userId,
          orderId: orderResult.insertId
        });
      }

      await OrderModel.recordStatusHistory(connection, {
        orderId: orderResult.insertId,
        newStatus: 'pending',
        changedByUserId: userId,
        changedByRole: 'customer',
        note: 'Khách hàng tạo đơn hàng'
      });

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

    const [details, history] = await Promise.all([
      pool.execute(
        'SELECT * FROM order_details WHERE order_id = ? ORDER BY id',
        [orders[0].id]
      ),
      pool.execute(`
        SELECT h.*, u.full_name AS changed_by_name
        FROM order_status_history h
        LEFT JOIN users u ON u.id = h.changed_by_user_id
        WHERE h.order_id = ?
        ORDER BY h.created_at ASC, h.id ASC
      `, [orders[0].id])
    ]);

    return {
      ...orders[0],
      details: details[0],
      statusHistory: history[0]
    };
  }

  static async list({
    status = '',
    q = '',
    paymentMethod = '',
    dateFrom = '',
    dateTo = '',
    limit = 500
  } = {}) {
    const params = [];
    let sql = `
      SELECT o.*, u.full_name AS customer_name, u.email AS customer_email,
             COUNT(od.id) AS line_count, SUM(od.quantity) AS item_count
      FROM orders o
      JOIN users u ON u.id = o.user_id
      LEFT JOIN order_details od ON od.order_id = o.id
      WHERE 1 = 1`;

    if (STATUS_VALUES.includes(status)) {
      sql += ' AND o.status = ?';
      params.push(status);
    }
    if (q) {
      sql += ' AND (o.order_code LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (['cod', 'bank_transfer'].includes(paymentMethod)) {
      sql += ' AND o.payment_method = ?';
      params.push(paymentMethod);
    }
    if (isIsoDate(dateFrom)) {
      sql += ' AND o.created_at >= ?';
      params.push(`${dateFrom} 00:00:00`);
    }
    if (isIsoDate(dateTo)) {
      sql += ' AND o.created_at < DATE_ADD(?, INTERVAL 1 DAY)';
      params.push(`${dateTo} 00:00:00`);
    }

    const safeLimit = toPositiveInt(limit, 500, 1000);
    sql += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ${safeLimit}`;
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async updateStatus(id, status, actor = {}) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [orders] = await connection.execute(
        `SELECT id, status, payment_method, payment_status, coupon_id
         FROM orders WHERE id = ? FOR UPDATE`,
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

      const note = String(actor.note || '').trim().slice(0, 255);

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
          await CouponModel.cancelUsage(connection, order.id);
        }
      }

      const paymentStatus = status === 'completed' && order.payment_method === 'cod'
        ? 'paid'
        : null;

      if (status === 'cancelled') {
        await connection.execute(
          'UPDATE orders SET status = ?, cancel_reason = ? WHERE id = ?',
          [status, note || 'Quản trị viên hủy đơn hàng', id]
        );
      } else if (paymentStatus) {
        await connection.execute(
          'UPDATE orders SET status = ?, payment_status = ? WHERE id = ?',
          [status, paymentStatus, id]
        );
      } else {
        await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
      }

      await OrderModel.recordStatusHistory(connection, {
        orderId: id,
        oldStatus: order.status,
        newStatus: status,
        changedByUserId: actor.userId || null,
        changedByRole: actor.role || 'admin',
        note: note || `Cập nhật trạng thái từ ${order.status} sang ${status}`
      });

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async cancelByUser(orderCode, userId, reason) {
    const cleanReason = String(reason || '').trim();
    if (cleanReason.length < 5 || cleanReason.length > 255) {
      throw new Error('Lý do hủy phải từ 5 đến 255 ký tự.');
    }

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
        await CouponModel.cancelUsage(connection, order.id);
      }

      await connection.execute(`
        UPDATE orders SET status = 'cancelled', cancel_reason = ? WHERE id = ?
      `, [cleanReason, order.id]);

      await OrderModel.recordStatusHistory(connection, {
        orderId: order.id,
        oldStatus: order.status,
        newStatus: 'cancelled',
        changedByUserId: userId,
        changedByRole: 'customer',
        note: cleanReason
      });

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
