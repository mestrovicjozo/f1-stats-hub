export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Ruta nije pronađena: ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(status).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
}
