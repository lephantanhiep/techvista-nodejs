/**
 * Pool kết nối MySQL dùng mysql2/promise.
 * Tất cả model dùng pool này để tránh mở kết nối mới cho từng truy vấn.
 */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'techvista_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true,
  decimalNumbers: true,
  charset: 'utf8mb4'
});

async function testConnection() {
  const connection = await pool.getConnection();
  await connection.ping();
  connection.release();
  console.log('Kết nối MySQL thành công.');
}

module.exports = { pool, testConnection };
