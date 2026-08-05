/**
 * Kiểm tra tham chiếu nội bộ mà không cần khởi động MySQL:
 * - View được controller render phải tồn tại.
 * - Hàm controller dùng trong route phải được export.
 * - Ảnh sản phẩm trong seed.sql phải tồn tại trong public/.
 * Script này giúp phát hiện lỗi đổi tên file/route trước khi chạy tích hợp.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const errors = [];
const controllersDir = path.join(root, 'src', 'controllers');
const routesDir = path.join(root, 'src', 'routes');

for (const file of fs.readdirSync(controllersDir).filter((name) => name.endsWith('.js'))) {
  const full = path.join(controllersDir, file);
  const source = fs.readFileSync(full, 'utf8');
  for (const match of source.matchAll(/res\.render\(['"]([^'"]+)['"]/g)) {
    const viewFile = path.join(root, 'views', `${match[1]}.ejs`);
    if (!fs.existsSync(viewFile)) errors.push(`${file}: thiếu view ${match[1]}.ejs`);
  }
}

for (const file of fs.readdirSync(routesDir).filter((name) => name.endsWith('.js'))) {
  const full = path.join(routesDir, file);
  const source = fs.readFileSync(full, 'utf8');
  const controllerRequire = source.match(/require\(['"]\.\.\/controllers\/([^'"]+)['"]\)/);
  if (!controllerRequire) continue;
  const controllerFile = path.join(controllersDir, `${controllerRequire[1]}.js`);
  if (!fs.existsSync(controllerFile)) {
    errors.push(`${file}: thiếu controller ${controllerRequire[1]}.js`);
    continue;
  }
  const controllerSource = fs.readFileSync(controllerFile, 'utf8');
  const exported = new Set([...controllerSource.matchAll(/exports\.(\w+)\s*=/g)].map((m) => m[1]));
  for (const match of source.matchAll(/controller\.(\w+)/g)) {
    if (!exported.has(match[1])) errors.push(`${file}: controller chưa export ${match[1]}`);
  }
}

const seed = fs.readFileSync(path.join(root, 'database', 'seed.sql'), 'utf8');
for (const match of seed.matchAll(/['"](\/images\/products\/[^'"]+)['"]/g)) {
  const imageFile = path.join(root, 'public', match[1]);
  if (!fs.existsSync(imageFile)) errors.push(`seed.sql: thiếu ảnh ${match[1]}`);
}

if (errors.length) {
  console.error('Kiểm tra tham chiếu thất bại:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('Đã kiểm tra controller-route, controller-view và ảnh dữ liệu mẫu.');
