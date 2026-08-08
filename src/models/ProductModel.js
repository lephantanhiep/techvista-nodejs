const { pool } = require('../config/database');
const { toPositiveInt, toNonNegativeNumber } = require('../utils/helpers');

class ProductModel {
  /**
   * Tạo điều kiện lọc dùng chung cho trang khách và trang quản trị.
   * Mọi giá trị từ người dùng đều đi qua placeholder; riêng ORDER BY chỉ lấy từ sortMap.
   */
  static buildFilter(filters = {}) {
    const params = [];
    let where = 'WHERE 1 = 1';

    if (filters.activeOnly) {
      where += " AND p.status = 'active' AND c.status = 'active'";
    }
    if (filters.status && ['active', 'inactive'].includes(filters.status)) {
      where += ' AND p.status = ?';
      params.push(filters.status);
    }
    if (filters.q) {
      where += ' AND (p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.tags LIKE ?)';
      const keyword = `%${filters.q}%`;
      params.push(keyword, keyword, keyword, keyword);
    }
    if (filters.category) {
      where += ' AND c.slug = ?';
      params.push(filters.category);
    }
    if (filters.brand) {
      where += ' AND p.brand = ?';
      params.push(filters.brand);
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      where += ' AND p.price >= ?';
      params.push(toNonNegativeNumber(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      where += ' AND p.price <= ?';
      params.push(toNonNegativeNumber(filters.maxPrice, Number.MAX_SAFE_INTEGER));
    }
    if (filters.featuredOnly) {
      where += ' AND p.featured = 1';
    }
    if (filters.inStock) {
      where += ' AND p.stock > 0';
    }
    if (filters.onSale) {
      where += ' AND p.original_price IS NOT NULL AND p.original_price > p.price';
    }
    if (filters.stockStatus === 'out_of_stock') {
      where += ' AND p.stock = 0';
    } else if (filters.stockStatus === 'low_stock') {
      where += ' AND p.stock BETWEEN 1 AND 5';
    } else if (filters.stockStatus === 'in_stock') {
      where += ' AND p.stock > 5';
    }

    return { where, params };
  }

  /**
   * Truy vấn danh sách sản phẩm có tìm kiếm, lọc nâng cao, sắp xếp và phân trang.
   */
  static async list(filters = {}) {
    const page = toPositiveInt(filters.page, 1, 100000);
    const limit = toPositiveInt(filters.limit, 12, 100);
    const offset = (page - 1) * limit;
    const { where, params } = this.buildFilter(filters);
    const havingParams = [];
    let having = '';

    const minRating = Number(filters.minRating || 0);
    if ([3, 4, 5].includes(minRating)) {
      having = 'HAVING average_rating >= ?';
      havingParams.push(minRating);
    }

    const sortMap = {
      newest: 'p.created_at DESC',
      price_asc: 'p.price ASC',
      price_desc: 'p.price DESC',
      name_asc: 'p.name ASC',
      best_selling: 'p.sold_count DESC',
      stock_asc: 'p.stock ASC',
      rating_desc: 'average_rating DESC, review_count DESC',
      discount_desc: `CASE
        WHEN p.original_price IS NOT NULL AND p.original_price > p.price
        THEN (p.original_price - p.price) / p.original_price
        ELSE 0 END DESC`
    };
    const orderBy = sortMap[filters.sort] || 'p.featured DESC, p.sold_count DESC, p.created_at DESC';

    const sql = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.status AS category_status,
             COALESCE(AVG(CASE WHEN r.status = 'approved' THEN r.rating END), 0) AS average_rating,
             COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) AS review_count,
             CASE
               WHEN p.original_price IS NOT NULL AND p.original_price > p.price
               THEN ROUND((p.original_price - p.price) * 100 / p.original_price)
               ELSE 0
             END AS discount_percent
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_reviews r ON r.product_id = p.id
      ${where}
      GROUP BY p.id
      ${having}
      ORDER BY ${orderBy}
      LIMIT ${limit} OFFSET ${offset}
    `;
    const [rows] = await pool.execute(sql, [...params, ...havingParams]);
    return rows;
  }

  static async countFiltered(filters = {}) {
    const { where, params } = this.buildFilter(filters);
    let ratingCondition = '';
    const minRating = Number(filters.minRating || 0);
    if ([3, 4, 5].includes(minRating)) {
      ratingCondition = `
        AND COALESCE((
          SELECT AVG(r.rating)
          FROM product_reviews r
          WHERE r.product_id = p.id AND r.status = 'approved'
        ), 0) >= ?`;
      params.push(minRating);
    }

    const [rows] = await pool.execute(`
      SELECT COUNT(*) AS total
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${where}
      ${ratingCondition}
    `, params);
    return Number(rows[0].total);
  }

  static async brands() {
    const [rows] = await pool.query(
      "SELECT DISTINCT brand FROM products WHERE status = 'active' ORDER BY brand"
    );
    return rows.map((row) => row.brand);
  }

  static async findBySlug(slug) {
    const [rows] = await pool.execute(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.status AS category_status,
             COALESCE(AVG(CASE WHEN r.status = 'approved' THEN r.rating END), 0) AS average_rating,
             COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) AS review_count,
             CASE
               WHEN p.original_price IS NOT NULL AND p.original_price > p.price
               THEN ROUND((p.original_price - p.price) * 100 / p.original_price)
               ELSE 0
             END AS discount_percent
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_reviews r ON r.product_id = p.id
      WHERE p.slug = ?
      GROUP BY p.id
      LIMIT 1
    `, [slug]);
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name
       FROM products p JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Kiểm tra trùng slug hoặc SKU để trả thông báo dễ hiểu thay vì lỗi MySQL thô.
   */
  static async findConflict({ slug, sku, excludeId = null }) {
    const params = [slug, sku];
    let sql = 'SELECT id, slug, sku FROM products WHERE (slug = ? OR sku = ?)';
    if (excludeId) {
      sql += ' AND id <> ?';
      params.push(excludeId);
    }
    sql += ' LIMIT 1';
    const [rows] = await pool.execute(sql, params);
    return rows[0] || null;
  }

  static async create(data) {
    const [result] = await pool.execute(`
      INSERT INTO products(
        category_id, name, slug, sku, brand, price, original_price, stock,
        image_url, short_description, description, specifications, tags,
        warranty_months, status, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      data.categoryId, data.name, data.slug, data.sku, data.brand,
      data.price, data.originalPrice || null, data.stock,
      data.imageUrl || '/images/product-placeholder.svg',
      data.shortDescription || null, data.description || null,
      data.specifications || null, data.tags || null,
      data.warrantyMonths || 12, data.status || 'active', data.featured ? 1 : 0
    ]);
    return result.insertId;
  }

  static async update(id, data) {
    await pool.execute(`
      UPDATE products SET
        category_id = ?, name = ?, slug = ?, sku = ?, brand = ?, price = ?,
        original_price = ?, stock = ?, image_url = ?, short_description = ?,
        description = ?, specifications = ?, tags = ?, warranty_months = ?,
        status = ?, featured = ?
      WHERE id = ?
    `, [
      data.categoryId, data.name, data.slug, data.sku, data.brand,
      data.price, data.originalPrice || null, data.stock,
      data.imageUrl || '/images/product-placeholder.svg',
      data.shortDescription || null, data.description || null,
      data.specifications || null, data.tags || null,
      data.warrantyMonths || 12, data.status || 'active', data.featured ? 1 : 0, id
    ]);
  }

  static async delete(id) {
    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  }

  static async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM products');
    return Number(rows[0].total);
  }

  static async lowStock(limit = 8) {
    const safeLimit = toPositiveInt(limit, 8, 50);
    const [rows] = await pool.query(`
      SELECT id, name, sku, stock, status
      FROM products
      ORDER BY stock ASC, name ASC
      LIMIT ${safeLimit}
    `);
    return rows;
  }
}

module.exports = ProductModel;
