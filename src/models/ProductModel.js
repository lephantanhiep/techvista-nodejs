const { pool } = require('../config/database');
const { toPositiveInt, toNonNegativeNumber } = require('../utils/helpers');

class ProductModel {
  /**
   * Truy vấn danh sách sản phẩm có tìm kiếm, lọc, sắp xếp và phân trang.
   * Các giá trị từ người dùng luôn truyền qua placeholder để hạn chế SQL Injection.
   */
  static async list(filters = {}) {
    const page = toPositiveInt(filters.page, 1, 100000);
    const limit = toPositiveInt(filters.limit, 12, 100);
    const offset = (page - 1) * limit;
    const params = [];
    let where = 'WHERE 1 = 1';

    if (filters.activeOnly) {
      where += " AND p.status = 'active' AND c.status = 'active'";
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

    const sortMap = {
      newest: 'p.created_at DESC',
      price_asc: 'p.price ASC',
      price_desc: 'p.price DESC',
      name_asc: 'p.name ASC',
      best_selling: 'p.sold_count DESC',
      stock_asc: 'p.stock ASC'
    };
    const orderBy = sortMap[filters.sort] || 'p.featured DESC, p.sold_count DESC, p.created_at DESC';

    const sql = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.status AS category_status,
             COALESCE(AVG(CASE WHEN r.status = 'approved' THEN r.rating END), 0) AS average_rating,
             COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) AS review_count
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_reviews r ON r.product_id = p.id
      ${where}
      GROUP BY p.id
      ORDER BY ${orderBy}
      LIMIT ${limit} OFFSET ${offset}
    `;
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async countFiltered(filters = {}) {
    const params = [];
    let sql = `SELECT COUNT(*) AS total
               FROM products p JOIN categories c ON c.id = p.category_id
               WHERE 1 = 1`;
    if (filters.activeOnly) sql += " AND p.status = 'active' AND c.status = 'active'";
    if (filters.q) {
      sql += ' AND (p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.tags LIKE ?)';
      const keyword = `%${filters.q}%`;
      params.push(keyword, keyword, keyword, keyword);
    }
    if (filters.category) {
      sql += ' AND c.slug = ?';
      params.push(filters.category);
    }
    if (filters.brand) {
      sql += ' AND p.brand = ?';
      params.push(filters.brand);
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      sql += ' AND p.price >= ?';
      params.push(toNonNegativeNumber(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      sql += ' AND p.price <= ?';
      params.push(toNonNegativeNumber(filters.maxPrice, Number.MAX_SAFE_INTEGER));
    }
    const [rows] = await pool.execute(sql, params);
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
             COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) AS review_count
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
