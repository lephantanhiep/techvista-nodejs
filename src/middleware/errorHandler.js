function notFound(req, res) {
  return res.status(404).render('errors/404', { title: 'Không tìm thấy trang' });
}

function errorHandler(error, req, res, next) {
  console.error('[TechVista error]', error);
  if (res.headersSent) return next(error);
  return res.status(error.status || 500).render('errors/500', {
    title: 'Lỗi hệ thống',
    error
  });
}

module.exports = { notFound, errorHandler };
