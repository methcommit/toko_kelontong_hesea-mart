function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  console.error(error);
  res.status(error.status || 500).json({
    ok: false,
    message: error.message || "Terjadi kesalahan pada server.",
  });
}

module.exports = { notFoundHandler, errorHandler };
