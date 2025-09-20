import { HttpError } from '../../shared/http_errors.js';
import { ErrorCode } from '../../shared/errors.js';

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
      meta: err.meta,
    });
  }
  console.error("Unhandled error:", err);
  return res
    .status(500)
    .json({
      status: "error",
      code: ErrorCode.INTERNAL_ERROR,
      error: "Error interno del servidor",
    });
}