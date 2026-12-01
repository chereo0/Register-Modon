import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "المسار غير موجود" });
};

/** Never returns internal details, and never logs request bodies (they hold personal data). */
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status: number = error?.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) {
    console.error(`${req.method} ${req.path} failed: ${error?.name ?? "Error"}`);
    if (process.env.NODE_ENV !== "production") console.error(error?.stack);
  }
  res.status(status).json({ error: status === 500 ? "حدث خطأ في الخادم" : "طلب غير صالح" });
};
