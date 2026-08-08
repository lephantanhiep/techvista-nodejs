const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const required = [
  'server.js', 'src/app.js', 'src/config/database.js',
  'database/schema.sql', 'database/seed.sql', '.env.example',
  'views/home/index.ejs', 'views/products/index.ejs', 'views/admin/dashboard.ejs',
  'docs/thanh-vien/01_Le_Phan_Tan_Hiep.md',
  'docs/thanh-vien/02_Nguyen_Hoang_Nam.md',
  'docs/thanh-vien/03_Trinh_To_Uyen.md',
  'docs/thanh-vien/04_Ho_Nhat_Minh.md',
  'docs/thanh-vien/05_Nguyen_Hai_Trung.md'
];

const missing = required.filter((item) => !fs.existsSync(path.join(root, item)));
if (missing.length) {
  console.error('Thiếu file bắt buộc:\n- ' + missing.join('\n- '));
  process.exit(1);
}

function walk(directory, extension, result = []) {
  for (const name of fs.readdirSync(directory)) {
    const full = path.join(directory, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, extension, result);
    else if (full.endsWith(extension)) result.push(full);
  }
  return result;
}

const ejsFiles = walk(path.join(root, 'views'), '.ejs');
const includePattern = /include\(['"]([^'"]+)['"]/g;
const includeErrors = [];
for (const file of ejsFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const openTags = (content.match(/<%/g) || []).length;
  const closeTags = (content.match(/%>/g) || []).length;
  if (openTags !== closeTags) includeErrors.push(`${path.relative(root, file)}: lệch cặp <% và %>`);

  let match;
  while ((match = includePattern.exec(content))) {
    const target = path.resolve(path.dirname(file), `${match[1]}.ejs`);
    if (!fs.existsSync(target)) includeErrors.push(`${path.relative(root, file)}: thiếu include ${match[1]}`);
  }
}

const schema = fs.readFileSync(path.join(root, 'database/schema.sql'), 'utf8');
const tables = [...schema.matchAll(/CREATE TABLE\s+(\w+)/gi)].map((match) => match[1]);
const expectedTables = ['users','login_activity','categories','products','carts','cart_items','coupons','orders','coupon_usages','order_details','order_status_history','wishlists','product_reviews','contact_messages'];
for (const table of expectedTables) {
  if (!tables.includes(table)) includeErrors.push(`database/schema.sql: thiếu bảng ${table}`);
}

if (includeErrors.length) {
  console.error('Kiểm tra cấu trúc thất bại:\n- ' + includeErrors.join('\n- '));
  process.exit(1);
}
console.log(`Đã kiểm tra ${ejsFiles.length} giao diện EJS, ${tables.length} bảng database và các file bắt buộc.`);
