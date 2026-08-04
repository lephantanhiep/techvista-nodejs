// JavaScript phía trình duyệt chỉ xử lý trải nghiệm giao diện.
// Dữ liệu nghiệp vụ quan trọng vẫn được xác thực lại ở Node.js server.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const message = form.dataset.confirm || 'Bạn chắc chắn muốn thực hiện?';
      if (!window.confirm(message)) event.preventDefault();
    });
  });

  const nameInput = document.querySelector('input[name="name"]');
  const slugInput = document.querySelector('[data-slug-target]');
  if (nameInput && slugInput && !slugInput.value) {
    nameInput.addEventListener('input', () => {
      slugInput.value = nameInput.value
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    });
  }

  document.querySelectorAll('.alert').forEach((alert) => {
    setTimeout(() => alert.classList.add('fade'), 6000);
  });
});
