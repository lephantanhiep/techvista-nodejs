/**
 * Các hàm tiện ích dùng chung trong toàn dự án.
 * Tách riêng giúp controller gọn, dễ kiểm thử và dễ giải thích khi review.
 */
function toPositiveInt(value, fallback = 1, max = 9999) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 1) return fallback;
  return Math.min(number, max);
}

function toNonNegativeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

function slugify(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function generateOrderCode() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TV${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${random}`;
}

function calculateShippingFee(subtotal) {
  return Number(subtotal) >= 10_000_000 ? 0 : 30_000;
}

function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  const orderSubtotal = Number(subtotal);
  if (orderSubtotal < Number(coupon.min_order_amount || 0)) return 0;

  let discount = coupon.discount_type === 'percent'
    ? orderSubtotal * Number(coupon.discount_value) / 100
    : Number(coupon.discount_value);

  if (coupon.max_discount_amount) {
    discount = Math.min(discount, Number(coupon.max_discount_amount));
  }
  return Math.min(Math.max(discount, 0), orderSubtotal);
}

module.exports = {
  toPositiveInt,
  toNonNegativeNumber,
  slugify,
  generateOrderCode,
  calculateShippingFee,
  calculateCouponDiscount
};
