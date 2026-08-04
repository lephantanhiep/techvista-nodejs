/**
 * Điểm khởi động của ứng dụng TechVista.
 * File này chỉ tạo HTTP server; phần cấu hình Express nằm trong src/app.js.
 */
require('dotenv').config();
const app = require('./src/app');
const { testConnection } = require('./src/config/database');

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`TechVista đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Không thể khởi động ứng dụng:', error.message);
    console.error('Hãy kiểm tra MySQL/XAMPP, file .env và chạy database/schema.sql + seed.sql.');
    process.exit(1);
  }
}

start();
